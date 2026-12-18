package com.lifescript.scheduler.csp;

import com.lifescript.model.Plan;
import com.lifescript.scheduler.BenchmarkMetrics;
import com.lifescript.scheduler.BenchmarkPlans;
import com.lifescript.scheduler.Schedule;
import com.lifescript.scheduler.ScheduleVerifier;
import com.lifescript.scheduler.SchedulerSettings;
import com.lifescript.scheduler.greedy.GreedyScheduler;
import org.junit.jupiter.api.Tag;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

import static com.lifescript.TestPlans.build;
import static org.junit.jupiter.api.Assertions.assertEquals;

// Thesis Chapter 6; results in target/benchmark/. Every schedule and planted solution is verified. Run with:
//   ./mvnw test -Dgroups=benchmark -Dbenchmark.excluded=none -Dtest=SchedulerBenchmark
@Tag("benchmark")
class SchedulerBenchmark {

    private static final Duration TIME_LIMIT = Duration.ofSeconds(2);
    private static final Duration OPTIMUM_LIMIT = Duration.ofSeconds(30);
    private static final List<Duration> TIME_LIMITS = List.of(Duration.ofMillis(500), Duration.ofSeconds(1),
            Duration.ofSeconds(2), Duration.ofSeconds(5), Duration.ofSeconds(10));
    private static final List<Double> SLACK_FACTORS = List.of(0.0, 1.0, 1.25, 1.5, 2.0, 3.0, Double.POSITIVE_INFINITY);
    private static final double DEFAULT_SLACK_FACTOR = 1.5;
    private static final List<Long> SEEDS = seeds(1);
    // The slack factor is compared on other plans than the ones reported, so it isn't chosen for them.
    private static final List<Long> TUNING_SEEDS = seeds(101);
    private static final int GREEDY_REPEATS = 5;
    private static final List<String> SCHEDULERS = List.of("greedy", "choco", "hybrid");
    private static final Path OUT = Path.of("target", "benchmark");

    private static List<Long> seeds(long first) {
        return java.util.stream.LongStream.range(first, first + 10).boxed().toList();
    }

    // Series A: size at a fixed tightness. Series B: tightness at a fixed size; above 1 nothing is planted.
    private static List<BenchmarkPlans.Spec> groups(long seed) {
        return List.of(new BenchmarkPlans.Spec(10, 0.8, true, seed), new BenchmarkPlans.Spec(20, 0.8, true, seed),
                new BenchmarkPlans.Spec(40, 0.8, true, seed), new BenchmarkPlans.Spec(20, 0.5, true, seed),
                new BenchmarkPlans.Spec(20, 0.95, true, seed), new BenchmarkPlans.Spec(20, 1.3, false, seed));
    }

    private static String series(BenchmarkPlans.Spec spec) {
        boolean a = spec.planted() && spec.tightness() == 0.8;
        boolean b = spec.tasks() == 20;
        return a && b ? "A+B" : a ? "A" : "B";
    }

    private static String groupName(BenchmarkPlans.Spec spec) {
        return series(spec) + " | " + spec.tasks() + " tasks | tightness " + spec.tightness()
                + (spec.planted() ? " (planted)" : " (not planted)");
    }

    // provenLevels: null for greedy.
    record Run(Schedule schedule, Integer provenLevels, double millis) {
    }

    static Run greedy(Plan plan, double slackFactor) {
        Schedule schedule = null;
        double[] times = new double[GREEDY_REPEATS];
        for (int i = 0; i < GREEDY_REPEATS; i++) {
            long start = System.nanoTime();
            schedule = new GreedyScheduler(SchedulerSettings.DEFAULTS, slackFactor).schedule(plan, BenchmarkPlans.NOW);
            times[i] = (System.nanoTime() - start) / 1e6;
        }
        Arrays.sort(times);
        return new Run(schedule, null, times[GREEDY_REPEATS / 2]);
    }

    static Run run(String scheduler, Plan plan, Duration limit) {
        if (scheduler.equals("greedy")) {
            return greedy(plan, DEFAULT_SLACK_FACTOR);
        }
        LocalDateTime now = BenchmarkPlans.NOW;
        long start = System.nanoTime();
        CspProblem problem = CspProblem.of(plan, now, SchedulerSettings.DEFAULTS);
        CspSolution solution = scheduler.equals("choco")
                ? new ChocoScheduler(SchedulerSettings.DEFAULTS, limit).solve(problem)
                : new HybridScheduler(SchedulerSettings.DEFAULTS, limit).solve(problem, plan, now);
        Schedule schedule = CspSchedules.toSchedule(problem, solution);
        return new Run(schedule, solution.provenLevels(), (System.nanoTime() - start) / 1e6);
    }

    private static void warmUp() {
        Plan plan = build(BenchmarkPlans.generate(new BenchmarkPlans.Spec(20, 0.8, true, 99)).text());
        SCHEDULERS.forEach(s -> run(s, plan, TIME_LIMIT));
    }

    private static void verify(Plan plan, Schedule schedule, String label, List<String> violations) {
        ScheduleVerifier.verify(plan, BenchmarkPlans.NOW, schedule).forEach(v -> violations.add(label + ": " + v));
    }

    @Test
    void benchmark() throws IOException {
        Files.createDirectories(OUT.resolve("plans"));
        warmUp();
        StringBuilder csv = new StringBuilder("series,tasks,target_tightness,tightness,planted,seed,occurrences,deadlines,"
                + "dependencies,repeating,scheduler,placed_critical,placed_high,placed_medium,placed_low,total_critical,"
                + "total_high,total_medium,total_low,placed,total,placed_minutes,total_minutes,mean_energy_distance,"
                + "matching_share,deadline_warnings,break_warnings,millis,proven_levels,violations\n");
        Map<String, Group> groups = new LinkedHashMap<>();
        List<String> violations = new ArrayList<>();
        for (long seed : SEEDS) {
            for (BenchmarkPlans.Spec spec : groups(seed)) {
                BenchmarkPlans.Generated generated = BenchmarkPlans.generate(spec);
                Files.writeString(OUT.resolve("plans").resolve(spec.name() + ".ls"), generated.text());
                Plan plan = build(generated.text());
                if (spec.planted()) {
                    verify(plan, BenchmarkPlans.plantedSchedule(plan, generated.planted()), "planted " + spec.name(), violations);
                }
                Group group = groups.computeIfAbsent(groupName(spec), k -> new Group());
                group.stats.add(generated.stats());
                Map<String, BenchmarkMetrics> metrics = new HashMap<>();
                for (String scheduler : SCHEDULERS) {
                    Run run = run(scheduler, plan, TIME_LIMIT);
                    int before = violations.size();
                    verify(plan, run.schedule(), scheduler + " " + spec.name(), violations);
                    BenchmarkMetrics m = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, run.schedule());
                    metrics.put(scheduler, m);
                    group.of(scheduler).add(m, run, spec.planted());
                    BenchmarkPlans.Stats st = generated.stats();
                    csv.append(String.join(",", series(spec), str(spec.tasks()), str(spec.tightness()),
                            f(st.tightness()), str(spec.planted()), str(spec.seed()), str(st.occurrences()),
                            str(st.deadlines()), str(st.dependencies()), str(st.repeating()), scheduler,
                            str(m.placed()[0]), str(m.placed()[1]), str(m.placed()[2]), str(m.placed()[3]),
                            str(m.total()[0]), str(m.total()[1]), str(m.total()[2]), str(m.total()[3]),
                            str(m.placedCount()), str(m.totalCount()), str(m.placedMinutes()), str(m.totalMinutes()),
                            f(m.meanEnergyDistance()), f(m.matchingShare()), str(m.deadlineWarnings()),
                            str(m.breakWarnings()), f(run.millis()), run.provenLevels() == null ? "" : str(run.provenLevels()),
                            str(violations.size() - before))).append('\n');
                }
                for (String scheduler : List.of("choco", "hybrid")) {
                    group.of(scheduler).compare(metrics.get(scheduler), metrics.get("greedy"));
                }
            }
        }
        Files.writeString(OUT.resolve("results.csv"), csv);
        Files.writeString(OUT.resolve("summary.md"), "# Scheduler benchmark\n\n" + metadata() + "\n"
                + table(groups, true) + violationsText(violations));
        assertEquals(List.of(), violations);
    }

    // How the CSP and the hybrid improve with more time, to justify the 2-second limit of an interactive tool.
    @Test
    void timeLimits() throws IOException {
        Files.createDirectories(OUT);
        warmUp();
        Map<String, Group> groups = new LinkedHashMap<>();
        List<String> violations = new ArrayList<>();
        for (long seed : SEEDS) {
            for (BenchmarkPlans.Spec spec : List.of(new BenchmarkPlans.Spec(20, 0.8, true, seed),
                    new BenchmarkPlans.Spec(40, 0.8, true, seed), new BenchmarkPlans.Spec(20, 1.3, false, seed))) {
                Plan plan = build(BenchmarkPlans.generate(spec).text());
                BenchmarkMetrics greedy = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, run("greedy", plan, TIME_LIMIT).schedule());
                for (String scheduler : List.of("choco", "hybrid")) {
                    for (Duration limit : TIME_LIMITS) {
                        Run run = run(scheduler, plan, limit);
                        verify(plan, run.schedule(), scheduler + " " + limit + " " + spec.name(), violations);
                        BenchmarkMetrics m = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, run.schedule());
                        Totals totals = groups.computeIfAbsent(groupName(spec) + " | " + scheduler + " | "
                                + limit.toMillis() / 1000.0 + " s", k -> new Group()).of(scheduler);
                        totals.add(m, run, spec.planted());
                        totals.compare(m, greedy);
                    }
                }
            }
        }
        Files.writeString(OUT.resolve("timelimits.md"), "# CSP time limits\n\n" + metadata() + "\n"
                + table(groups, false) + violationsText(violations));
        assertEquals(List.of(), violations);
    }

    // Greedy's tight-task rule (a task is tight when its slack < factor x its duration) for several factors; 0 is
    // pure priority order, infinity pure least slack. Compared on the tuning seeds, then on the reported seeds.
    @Test
    void slackFactor() throws IOException {
        Files.createDirectories(OUT);
        StringBuilder out = new StringBuilder("# Greedy slack factor\n\n" + metadata() + "\n");
        List<String> violations = new ArrayList<>();
        for (List<Long> seeds : List.of(TUNING_SEEDS, SEEDS)) {
            Map<String, Group> groups = new LinkedHashMap<>();
            for (long seed : seeds) {
                for (BenchmarkPlans.Spec spec : groups(seed)) {
                    if (spec.tightness() == 0.5) {
                        continue;
                    }
                    Plan plan = build(BenchmarkPlans.generate(spec).text());
                    BenchmarkMetrics reference = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW,
                            greedy(plan, DEFAULT_SLACK_FACTOR).schedule());
                    for (double factor : SLACK_FACTORS) {
                        Run run = greedy(plan, factor);
                        verify(plan, run.schedule(), "factor " + factor + " " + spec.name(), violations);
                        BenchmarkMetrics m = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, run.schedule());
                        Totals totals = groups.computeIfAbsent(groupName(spec) + " | factor " + factor,
                                k -> new Group()).of("greedy");
                        totals.add(m, run, spec.planted());
                        totals.compare(m, reference);
                    }
                }
            }
            out.append(seeds == TUNING_SEEDS ? "## Tuning seeds " : "## Reported seeds ").append(seeds.get(0)).append('-')
                    .append(seeds.get(seeds.size() - 1)).append(" (vs column: against factor 1.5)\n\n")
                    .append(table(groups, false).replace("| vs greedy |", "| vs 1.5 |")).append('\n');
        }
        Files.writeString(OUT.resolve("slackfactor.md"), out + violationsText(violations));
        assertEquals(List.of(), violations);
    }

    // Small overloaded plans, where the CSP gets 30 s: how close greedy and the 2-second hybrid come to it.
    @Test
    void optimaOnSmallPlans() throws IOException {
        Files.createDirectories(OUT);
        StringBuilder csv = new StringBuilder("seed,tasks,tightness,proven_levels,best_placed,greedy_placed,"
                + "hybrid_placed,greedy_equals_best,hybrid_equals_best,best_energy,greedy_energy,hybrid_energy,best_millis\n");
        List<String> violations = new ArrayList<>();
        for (long seed : SEEDS) {
            BenchmarkPlans.Spec spec = new BenchmarkPlans.Spec(8, 1.3, false, seed, 3);
            BenchmarkPlans.Generated generated = BenchmarkPlans.generate(spec);
            Plan plan = build(generated.text());
            Run best = run("choco", plan, OPTIMUM_LIMIT);
            Run greedy = run("greedy", plan, TIME_LIMIT);
            Run hybrid = run("hybrid", plan, TIME_LIMIT);
            for (Run r : List.of(best, greedy, hybrid)) {
                verify(plan, r.schedule(), spec.name(), violations);
            }
            BenchmarkMetrics o = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, best.schedule());
            BenchmarkMetrics g = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, greedy.schedule());
            BenchmarkMetrics h = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, hybrid.schedule());
            csv.append(String.join(",", str(seed), str(generated.stats().tasks()), f(generated.stats().tightness()),
                    str(best.provenLevels()), vector(o), vector(g), vector(h), str(g.comparePlacedTo(o) == 0),
                    str(h.comparePlacedTo(o) == 0), f(o.meanEnergyDistance()), f(g.meanEnergyDistance()),
                    f(h.meanEnergyDistance()), f(best.millis()))).append('\n');
        }
        Files.writeString(OUT.resolve("optima.csv"), csv);
        assertEquals(List.of(), violations);
    }

    // Whether a long run proves optimality, and whether it finds better schedules than the 30-second run.
    @Test
    void longRunsOnSmallPlans() throws IOException {
        Files.createDirectories(OUT);
        Duration longLimit = Duration.ofMinutes(5);
        StringBuilder csv = new StringBuilder("tasks,days,seed,tightness,long_proven_levels,long_millis,long_placed,"
                + "s30_proven_levels,s30_placed,greedy_placed,hybrid_placed,long_vs_30s,long_vs_greedy,long_vs_hybrid,"
                + "long_energy,s30_energy,greedy_energy,hybrid_energy\n");
        List<String> violations = new ArrayList<>();
        for (int[] size : new int[][]{{5, 2}, {8, 3}}) {
            for (long seed : SEEDS) {
                BenchmarkPlans.Spec spec = new BenchmarkPlans.Spec(size[0], 1.3, false, seed, size[1]);
                BenchmarkPlans.Generated generated = BenchmarkPlans.generate(spec);
                Plan plan = build(generated.text());
                Run longRun = run("choco", plan, longLimit);
                Run s30 = run("choco", plan, OPTIMUM_LIMIT);
                Run greedy = run("greedy", plan, TIME_LIMIT);
                Run hybrid = run("hybrid", plan, TIME_LIMIT);
                for (Run r : List.of(longRun, s30, greedy, hybrid)) {
                    verify(plan, r.schedule(), spec.name(), violations);
                }
                BenchmarkMetrics l = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, longRun.schedule());
                BenchmarkMetrics s = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, s30.schedule());
                BenchmarkMetrics g = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, greedy.schedule());
                BenchmarkMetrics h = BenchmarkMetrics.of(plan, BenchmarkPlans.NOW, hybrid.schedule());
                csv.append(String.join(",", str(size[0]), str(size[1]), str(seed), f(generated.stats().tightness()),
                        str(longRun.provenLevels()), f(longRun.millis()), vector(l), str(s30.provenLevels()), vector(s),
                        vector(g), vector(h), str(Integer.signum(l.comparePlacedTo(s))),
                        str(Integer.signum(l.comparePlacedTo(g))), str(Integer.signum(l.comparePlacedTo(h))),
                        f(l.meanEnergyDistance()), f(s.meanEnergyDistance()), f(g.meanEnergyDistance()),
                        f(h.meanEnergyDistance()))).append('\n');
                Files.writeString(OUT.resolve("longruns.csv"), csv);
            }
        }
        assertEquals(List.of(), violations);
    }

    private static final class Group {
        final List<BenchmarkPlans.Stats> stats = new ArrayList<>();
        final Map<String, Totals> schedulers = new LinkedHashMap<>();

        Totals of(String scheduler) {
            return schedulers.computeIfAbsent(scheduler, k -> new Totals());
        }
    }

    private static final class Totals {
        int plans;
        int placed;
        int total;
        boolean planted;
        int missedOnPlanted;
        int plansWithMisses;
        double energyDistance;
        double matching;
        int deadlineWarnings;
        int breakWarnings;
        final List<Double> millis = new ArrayList<>();
        boolean csp;
        int placementProven;
        int allProven;
        boolean compared;
        int better;
        int equal;
        int worse;

        void add(BenchmarkMetrics m, Run run, boolean planted) {
            plans++;
            placed += m.placedCount();
            total += m.totalCount();
            this.planted = planted;
            if (planted && m.placedCount() < m.totalCount()) {
                missedOnPlanted += m.totalCount() - m.placedCount();
                plansWithMisses++;
            }
            energyDistance += m.meanEnergyDistance();
            matching += m.matchingShare();
            deadlineWarnings += m.deadlineWarnings();
            breakWarnings += m.breakWarnings();
            millis.add(run.millis());
            if (run.provenLevels() != null) {
                csp = true;
                placementProven += run.provenLevels() >= 1 ? 1 : 0;
                allProven += run.provenLevels() == CspSolution.LEVELS ? 1 : 0;
            }
        }

        void compare(BenchmarkMetrics m, BenchmarkMetrics reference) {
            compared = true;
            int c = m.comparePlacedTo(reference);
            if (c > 0) better++;
            else if (c == 0) equal++;
            else worse++;
        }
    }

    private static String table(Map<String, Group> groups, boolean withTightness) {
        StringBuilder out = new StringBuilder("""
                Placed: occurrences placed / all. Missed (planted): occurrences left out of plans that provably fit \
                completely, and in how many plans. Energy distance: mean per placed task (0 best). Matching time: \
                share of placed task time at exactly the task's effort level. Warnings: mean per plan, deadline \
                buffer / shortened break. vs: plans placing better / equal / worse by priority. Proven: plans where \
                the solver proved priority placement / the whole objective optimal.

                | Group |%s Scheduler | Placed | Missed (planted) | Energy distance | Matching time | Warnings (deadline / break) | vs greedy | Time median | Proven (placement / all) |
                |---|%s---|---|---|---|---|---|---|---|---|
                """.formatted(withTightness ? " Tightness (actual) |" : "", withTightness ? "---|" : ""));
        groups.forEach((name, group) -> group.schedulers.forEach((scheduler, t) -> {
            String tightness = withTightness ? String.format(Locale.ROOT, " %.2f |",
                    group.stats.stream().mapToDouble(BenchmarkPlans.Stats::tightness).average().orElse(0)) : "";
            out.append(String.format(Locale.ROOT, "| %s |%s %s | %d/%d (%.1f%%) | %s | %.2f | %.0f%% | %.1f / %.1f | %s | %s | %s |%n",
                    name, tightness, scheduler, t.placed, t.total, 100.0 * t.placed / t.total,
                    t.planted ? t.missedOnPlanted + " in " + t.plansWithMisses + " plans" : "-",
                    t.energyDistance / t.plans, 100 * t.matching / t.plans, (double) t.deadlineWarnings / t.plans,
                    (double) t.breakWarnings / t.plans,
                    t.compared ? t.better + " / " + t.equal + " / " + t.worse : "-",
                    millis(median(t.millis)), t.csp ? t.placementProven + " / " + t.allProven + " of " + t.plans : "-"));
        }));
        return out.toString();
    }

    private static String violationsText(List<String> violations) {
        StringBuilder out = new StringBuilder("\nViolations found by the independent verifier: " + violations.size() + "\n");
        violations.forEach(v -> out.append("- ").append(v).append('\n'));
        return out.toString();
    }

    private static String metadata() {
        return "- Date: " + ZonedDateTime.now() + "\n"
                + "- Commit: " + git("rev-parse", "--short", "HEAD")
                + (git("status", "--porcelain").isBlank() ? "" : " (with uncommitted changes)") + "\n"
                + "- Java: " + System.getProperty("java.version") + ", " + System.getProperty("os.name") + ", "
                + Runtime.getRuntime().availableProcessors() + " logical processors"
                + (System.getenv("PROCESSOR_IDENTIFIER") != null ? ", " + System.getenv("PROCESSOR_IDENTIFIER") : "") + "\n"
                + "- CSP time limit: " + TIME_LIMIT.toSeconds() + " s unless stated; greedy time: median of "
                + GREEDY_REPEATS + " runs; " + SEEDS.size() + " plans per group\n"
                + "- Current time for every plan: " + BenchmarkPlans.NOW + "\n";
    }

    private static String git(String... args) {
        try {
            List<String> command = new ArrayList<>(List.of("git"));
            command.addAll(List.of(args));
            Process process = new ProcessBuilder(command).redirectErrorStream(true).start();
            String output = new String(process.getInputStream().readAllBytes()).trim();
            process.waitFor();
            return output;
        } catch (IOException | InterruptedException e) {
            return "unknown";
        }
    }

    private static double median(List<Double> values) {
        List<Double> sorted = values.stream().sorted().toList();
        return sorted.get(sorted.size() / 2);
    }

    private static String millis(double ms) {
        return ms < 1000 ? String.format(Locale.ROOT, "%.1f ms", ms) : String.format(Locale.ROOT, "%.2f s", ms / 1000);
    }

    private static String vector(BenchmarkMetrics m) {
        return m.placedCount() + " (" + m.placed()[0] + "/" + m.placed()[1] + "/" + m.placed()[2] + "/" + m.placed()[3] + ")";
    }

    private static String str(Object value) {
        return String.valueOf(value);
    }

    private static String f(double value) {
        return String.format(Locale.ROOT, "%.3f", value);
    }
}
