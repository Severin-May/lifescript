package com.lifescript.scheduler;

import com.lifescript.model.Plan;
import com.lifescript.model.TimeRange;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.TreeMap;

// Reproducible LifeScript plans for the benchmark. Tightness: the share of the free time (availability minus
// routines and events) that the tasks need, each with its 10-minute break.
// Planted (tightness up to 1): the tasks are laid out as a valid schedule first and the plan is written around it
// (deadlines at or after a task's end, dependencies on earlier tasks), so the plan provably fits completely.
// Not planted: deadlines and dependencies at random; for overloaded weeks.
public final class BenchmarkPlans {

    public static final LocalDate MONDAY = LocalDate.of(2026, 10, 5);
    public static final LocalDateTime NOW = MONDAY.atStartOfDay();

    private static final int STEP = 15;
    private static final int BREAK = 10;
    // A task's footprint in a planted schedule: its duration plus the break, rounded up to the 15-minute grid.
    private static final int GAP_AFTER = 15;
    private static final int MAX_DURATION = 240;
    private static final double DEADLINE_SHARE = 0.4;
    private static final double DEPENDENCY_SHARE = 0.25;
    private static final double REPEATING_SHARE = 0.1;

    private static final int[][][] WEEKDAY_AVAILABILITY = {
            {{540, 720}, {780, 1020}},   // 09-12, 13-17
            {{480, 720}, {780, 960}},    // 08-12, 13-16
            {{600, 780}, {840, 1140}},   // 10-13, 14-19
            {{780, 1260}},               // 13-21
            {{540, 1080}}};              // 09-18
    private static final int[][][] WEEKEND_AVAILABILITY = {{}, {{600, 840}}, {{960, 1200}}};
    private static final String[][] ENERGY_PROFILES = {
            {"06:00-12:00: high", "12:00-17:00: moderate", "17:00-22:00: low"},                         // morning person
            {"06:00-12:00: low", "12:00-17:00: moderate", "17:00-22:00: high"},                         // evening person
            {"08:00-12:00: high", "12:00-15:00: low", "15:00-19:00: moderate", "19:00-22:00: low"}};   // afternoon dip
    private static final String[] EFFORTS = {"high", "moderate", "low"};
    private static final String[][] REPEAT_DAYS = {{"monday", "wednesday", "friday"}, {"tuesday", "thursday"},
            {"monday", "tuesday", "wednesday", "thursday", "friday"}};

    // days: the length of the period, from Monday.
    public record Spec(int tasks, double tightness, boolean planted, long seed, int days) {
        public Spec(int tasks, double tightness, boolean planted, long seed) {
            this(tasks, tightness, planted, seed, 7);
        }

        public String name() {
            return String.format("t%03d_load%03d_%s_%dd_seed%02d", tasks, Math.round(tightness * 100),
                    planted ? "planted" : "random", days, seed);
        }
    }

    // One task occurrence of the planted schedule: day index 0-6, minutes of the day.
    public record PlantedTask(String name, int day, int start, int end) {
    }

    // tightness: as built, which can differ a little from the spec's after rounding and fragmentation.
    public record Stats(int tasks, int occurrences, int taskMinutes, int freeMinutes, double tightness,
                        int deadlines, int dependencies, int repeating) {
    }

    public record Generated(Spec spec, String text, Stats stats, List<PlantedTask> planted) {
    }

    private record Interval(int day, int start, int end) {
    }

    private record TaskSpec(String name, int duration, String priority, String effort, String deadline,
                            String dependency, List<String> repeatDays) {
    }

    private BenchmarkPlans() {
    }

    // Rounding and fitting tasks between events make a week come out emptier or fuller than asked, so the task
    // lengths are scaled and the same seed is generated again, until the tightness is within 3% (or the closest).
    public static Generated generate(Spec spec) {
        if (spec.planted && spec.tightness > 1) {
            throw new IllegalArgumentException("A planted plan must fit: tightness at most 1");
        }
        double scale = 1;
        Generated best = null;
        for (int attempt = 0; attempt < 8; attempt++) {
            Generated generated = new Builder(spec, scale).build();
            double actual = generated.stats.tightness();
            if (best == null || Math.abs(actual - spec.tightness) < Math.abs(best.stats.tightness() - spec.tightness)) {
                best = generated;
            }
            if (Math.abs(actual - spec.tightness) <= 0.03 * spec.tightness || actual == 0) {
                break;
            }
            scale = Math.max(0.3, Math.min(3, scale * spec.tightness / actual));
        }
        return best;
    }

    // The planted solution as a schedule, with the plan's routines and events, for the verifier.
    public static Schedule plantedSchedule(Plan plan, List<PlantedTask> planted) {
        Map<LocalDate, List<ScheduleEntry>> days = new TreeMap<>();
        for (LocalDate date : plan.period().start().datesUntil(plan.period().end().plusDays(1)).toList()) {
            List<ScheduleEntry> entries = new ArrayList<>();
            plan.routines().stream().filter(r -> r.occursOn(date))
                    .forEach(r -> entries.add(new ScheduleEntry(EntryType.ROUTINE, r.name(), r.timeRange(), null)));
            plan.events().stream().filter(e -> e.occursOn(date))
                    .forEach(e -> entries.add(new ScheduleEntry(EntryType.EVENT, e.name(), e.timeRange(), e.note())));
            days.put(date, entries);
        }
        for (PlantedTask task : planted) {
            TimeRange time = new TimeRange(LocalTime.of(task.start() / 60, task.start() % 60),
                    LocalTime.of(task.end() / 60 % 24, task.end() % 60));
            days.get(MONDAY.plusDays(task.day())).add(new ScheduleEntry(EntryType.TASK, task.name(), time, null));
        }
        return new Schedule(days, List.of(), List.of());
    }

    private static final class Builder {
        private final Spec spec;
        private final double scale;
        private final Random random;
        private final int[][][] availability = new int[7][][];
        private final List<int[]> events = new ArrayList<>();   // {day, start, end}
        private final String[] energy;
        private final List<TaskSpec> tasks = new ArrayList<>();
        private final List<PlantedTask> planted = new ArrayList<>();

        Builder(Spec spec, double scale) {
            this.spec = spec;
            this.scale = scale;
            this.random = new Random(spec.seed);
            for (int day = 0; day < 7; day++) {
                availability[day] = day < 5 ? pick(WEEKDAY_AVAILABILITY) : pick(WEEKEND_AVAILABILITY);
            }
            energy = pick(ENERGY_PROFILES);
            int eventCount = 2 + random.nextInt(2);
            while (events.size() < eventCount) {
                int day = random.nextInt(Math.min(5, spec.days));
                int start = (9 + random.nextInt(10)) * 60;
                int end = start + (random.nextBoolean() ? 60 : 90);
                if (events.stream().noneMatch(e -> e[0] == day && e[1] < end + 60 && start < e[2] + 60)) {
                    events.add(new int[]{day, start, end});
                }
            }
        }

        Generated build() {
            List<Interval> free = freeTime(GAP_AFTER);
            int freeMinutes = freeTime(0).stream().mapToInt(i -> i.end - i.start).sum();
            int repeatingCount = (int) Math.round(spec.tasks * REPEATING_SHARE);
            int target = (int) Math.round(spec.tightness * freeMinutes * scale);
            int used = 0;
            for (int r = 0; r < repeatingCount; r++) {
                used += addRepeating(r, free);
            }
            int oneOffs = spec.tasks - repeatingCount;
            if (spec.planted) {
                plantOneOffs(oneOffs, target - used, free);
            } else {
                randomOneOffs(oneOffs, target - used, free);
            }
            return new Generated(spec, text(), stats(freeMinutes), List.copyOf(planted));
        }

        // A short habit on fixed days. When planting, it takes the start of the day's first free interval.
        private int addRepeating(int index, List<Interval> free) {
            String name = String.format("habit_%02d", index + 1);
            int duration = 30;
            List<String> days = new ArrayList<>();
            int used = 0;
            for (String dayName : pick(REPEAT_DAYS)) {
                int day = DayOfWeek.valueOf(dayName.toUpperCase()).ordinal();
                if (day >= spec.days) {
                    continue;
                }
                if (spec.planted) {
                    Interval first = free.stream().filter(i -> i.day == day && i.end - i.start >= duration + GAP_AFTER)
                            .findFirst().orElse(null);
                    if (first == null) {
                        continue;
                    }
                    planted.add(new PlantedTask(name, day, first.start, first.start + duration));
                    free.set(free.indexOf(first), new Interval(day, first.start + duration + GAP_AFTER, first.end));
                }
                days.add(dayName);
                used += duration + BREAK;
            }
            if (!days.isEmpty()) {
                tasks.add(new TaskSpec(name, duration, priority(), pick(EFFORTS), null, null, days));
            }
            return used;
        }

        // Walks through the free time in order, leaving random gaps, and cuts out one task after another, so every
        // task has a valid planted place. Tasks that no longer fit are not created.
        private void plantOneOffs(int count, int budget, List<Interval> free) {
            int freeLeft = free.stream().mapToInt(i -> i.end - i.start).sum();
            int slack = Math.max(0, freeLeft - budget);
            int mean = Math.max(STEP, budget / Math.max(1, count) - BREAK);
            int index = 0;
            int at = free.isEmpty() ? 0 : free.get(0).start;
            List<String> plantedNames = new ArrayList<>();
            for (int t = 0; t < count && index < free.size(); t++) {
                int remaining = count - t;
                int gap = roundDown(slack <= 0 ? 0 : random.nextInt(2 * slack / remaining + 1));
                int duration = clampDuration(roundNearest(mean * (0.5 + random.nextDouble())));
                at += gap;
                slack -= gap;
                while (index < free.size() && at + duration + GAP_AFTER > free.get(index).end) {
                    int fitting = roundDown(free.get(index).end - at - GAP_AFTER);
                    if (fitting >= STEP && fitting >= duration / 2) {
                        duration = fitting;
                        break;
                    }
                    slack -= Math.max(0, free.get(index).end - at);
                    index++;
                    if (index < free.size()) {
                        at = free.get(index).start;
                    }
                }
                if (index >= free.size()) {
                    break;
                }
                Interval interval = free.get(index);
                String name = String.format("task_%02d", t + 1);
                int start = at;
                int end = start + duration;
                planted.add(new PlantedTask(name, interval.day, start, end));
                String deadline = random.nextDouble() < DEADLINE_SHARE ? deadlineAfter(interval.day, end) : null;
                String dependency = !plantedNames.isEmpty() && random.nextDouble() < DEPENDENCY_SHARE
                        ? plantedNames.get(random.nextInt(plantedNames.size())) : null;
                tasks.add(new TaskSpec(name, duration, priority(), pick(EFFORTS), deadline, dependency, List.of()));
                plantedNames.add(name);
                at = end + GAP_AFTER;
            }
        }

        private void randomOneOffs(int count, int budget, List<Interval> free) {
            int longest = free.stream().mapToInt(i -> i.end - i.start - GAP_AFTER).max().orElse(STEP);
            int mean = Math.max(STEP, budget / Math.max(1, count) - BREAK);
            List<String> names = new ArrayList<>();
            for (int t = 0; t < count; t++) {
                String name = String.format("task_%02d", t + 1);
                int duration = Math.min(roundDown(longest), clampDuration(roundNearest(mean * (0.5 + random.nextDouble()))));
                String deadline = random.nextDouble() < DEADLINE_SHARE
                        ? deadlineAfter(random.nextInt(spec.days), (12 + random.nextInt(9)) * 60) : null;
                String dependency = !names.isEmpty() && random.nextDouble() < DEPENDENCY_SHARE
                        ? names.get(random.nextInt(names.size())) : null;
                tasks.add(new TaskSpec(name, duration, priority(), pick(EFFORTS), deadline, dependency, List.of()));
                names.add(name);
            }
        }

        // At or after `minute` on `day`: the same time, or up to two days later, on a full hour.
        private String deadlineAfter(int day, int minute) {
            int[] slackHours = {0, 1, 2, 4, 24, 48};
            int total = day * 1440 + minute + slackHours[random.nextInt(slackHours.length)] * 60;
            total = (total + 59) / 60 * 60;
            LocalDateTime time = MONDAY.atStartOfDay().plusMinutes(total);
            return time.toLocalDate() + " " + clock(time.getHour() * 60 + time.getMinute());
        }

        // Availability minus routines and events. `after`: minutes also kept free after each event, so a planted
        // task never cuts an event's break.
        private List<Interval> freeTime(int after) {
            List<Interval> free = new ArrayList<>();
            for (int day = 0; day < spec.days; day++) {
                for (int[] range : availability[day]) {
                    List<int[]> pieces = new ArrayList<>(List.of(new int[]{range[0], range[1]}));
                    for (int[] event : events) {
                        if (event[0] == day) {
                            pieces = minus(pieces, event[1], event[2] + after);
                        }
                    }
                    pieces = minus(pieces, 7 * 60, 7 * 60 + 30 + after);
                    for (int[] piece : pieces) {
                        if (piece[1] > piece[0]) {
                            free.add(new Interval(day, piece[0], piece[1]));
                        }
                    }
                }
            }
            return free;
        }

        private static List<int[]> minus(List<int[]> pieces, int start, int end) {
            List<int[]> result = new ArrayList<>();
            for (int[] piece : pieces) {
                if (end <= piece[0] || piece[1] <= start) {
                    result.add(piece);
                    continue;
                }
                if (piece[0] < start) {
                    result.add(new int[]{piece[0], start});
                }
                if (end < piece[1]) {
                    result.add(new int[]{end, piece[1]});
                }
            }
            return result;
        }

        private Stats stats(int freeMinutes) {
            int occurrences = 0;
            int taskMinutes = 0;
            for (TaskSpec task : tasks) {
                int copies = task.repeatDays.isEmpty() ? 1 : task.repeatDays.size();
                occurrences += copies;
                taskMinutes += copies * (task.duration + BREAK);
            }
            int deadlines = (int) tasks.stream().filter(t -> t.deadline != null).count();
            int dependencies = (int) tasks.stream().filter(t -> t.dependency != null).count();
            int repeating = (int) tasks.stream().filter(t -> !t.repeatDays.isEmpty()).count();
            return new Stats(tasks.size(), occurrences, taskMinutes, freeMinutes,
                    freeMinutes == 0 ? 0 : (double) taskMinutes / freeMinutes, deadlines, dependencies, repeating);
        }

        private String text() {
            StringBuilder out = new StringBuilder();
            out.append("plan: ").append(spec.name()).append('\n')
                    .append("period: ").append(MONDAY).append(" to ").append(MONDAY.plusDays(spec.days - 1)).append("\n\n")
                    .append("settings:\n    break: ").append(BREAK).append("m\n\n")
                    .append("availability:\n");
            for (int day = 0; day < spec.days; day++) {
                if (availability[day].length == 0) {
                    continue;
                }
                List<String> ranges = new ArrayList<>();
                for (int[] range : availability[day]) {
                    ranges.add(clock(range[0]) + "-" + clock(range[1]));
                }
                out.append("    ").append(DayOfWeek.of(day + 1).name().toLowerCase()).append(": ")
                        .append(String.join(", ", ranges)).append('\n');
            }
            out.append("\nenergy profile:\n    default:\n");
            for (String entry : energy) {
                out.append("        ").append(entry).append('\n');
            }
            out.append("""

                    routines:
                        routine: morning_routine
                            time: 07:00
                            repeats: daily
                            activities:
                                get_ready: 30m

                    tasks:
                    """);
            for (TaskSpec task : tasks) {
                out.append("    task: ").append(task.name).append('\n')
                        .append("        duration: ").append(duration(task.duration)).append('\n')
                        .append("        priority: ").append(task.priority).append('\n')
                        .append("        effort: ").append(task.effort).append('\n');
                if (task.deadline != null) {
                    out.append("        deadline: ").append(task.deadline).append('\n');
                }
                if (task.dependency != null) {
                    out.append("        dependencies: ").append(task.dependency).append('\n');
                }
                if (!task.repeatDays.isEmpty()) {
                    out.append("        repeats: ").append(String.join(", ", task.repeatDays)).append('\n');
                }
                out.append('\n');
            }
            out.append("events:\n");
            for (int i = 0; i < events.size(); i++) {
                int[] event = events.get(i);
                out.append("    event: event_").append(i + 1).append('\n')
                        .append("        date: ").append(MONDAY.plusDays(event[0])).append('\n')
                        .append("        time: ").append(clock(event[1])).append('-').append(clock(event[2])).append("\n\n");
            }
            return out.toString();
        }

        private int clampDuration(int minutes) {
            return Math.max(STEP, Math.min(MAX_DURATION, minutes));
        }

        // About 10% critical, 30% high, 35% medium, 25% low.
        private String priority() {
            double r = random.nextDouble();
            return r < 0.10 ? "critical" : r < 0.40 ? "high" : r < 0.75 ? "medium" : "low";
        }

        private <T> T pick(T[] options) {
            return options[random.nextInt(options.length)];
        }
    }

    private static int roundNearest(double minutes) {
        return (int) Math.round(minutes / STEP) * STEP;
    }

    private static int roundDown(int minutes) {
        return Math.max(0, minutes / STEP * STEP);
    }

    private static String clock(int minutes) {
        return String.format("%02d:%02d", minutes / 60, minutes % 60);
    }

    private static String duration(int minutes) {
        return minutes % 60 == 0 ? minutes / 60 + "h" : minutes < 60 ? minutes + "m" : minutes / 60 + "h" + minutes % 60 + "m";
    }
}
