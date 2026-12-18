package com.lifescript.scheduler;

import com.lifescript.model.Plan;
import com.lifescript.model.TimeRange;
import com.lifescript.scheduler.csp.ChocoScheduler;
import com.lifescript.scheduler.csp.HybridScheduler;
import com.lifescript.scheduler.greedy.GreedyScheduler;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.Arguments;
import org.junit.jupiter.params.provider.MethodSource;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Stream;

import static com.lifescript.TestPlans.build;
import static com.lifescript.TestPlans.load;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

// The verifier must accept correct schedules and catch each kind of broken one. The broken schedules start from a
// hand-made correct one and change exactly one thing.
class ScheduleVerifierTest {

    private static final LocalDateTime NOW = LocalDateTime.parse("2026-10-05T00:00");
    private static final LocalDate MON = LocalDate.parse("2026-10-05");
    private static final LocalDate TUE = MON.plusDays(1);
    private static final LocalDate WED = MON.plusDays(2);

    private static final Plan PLAN = build("""
            plan: p
            period: 2026-10-05 to 2026-10-11

            settings:
                break: 10m

            availability:
                monday: 09:00-17:00
                tuesday: 09:00-12:00

            routines:
                routine: lunch
                    time: 12:00
                    repeats: monday
                    activities:
                        eat: 30m

            tasks:
                task: a
                    duration: 1h
                    priority: high
                    effort: high
                    deadline: 2026-10-05 12:00

                task: b
                    duration: 1h
                    priority: medium
                    effort: low
                    dependencies: a
                    break: 30m

                task: c
                    duration: 30m
                    priority: low
                    effort: low
                    repeats: monday, tuesday

            events:
                event: call
                    date: 2026-10-05
                    time: 15:00-16:00
            """);

    // a, then b with its own 30m break, lunch, c after lunch's break, the call; c on Tuesday.
    private static Map<LocalDate, List<ScheduleEntry>> correctDays() {
        Map<LocalDate, List<ScheduleEntry>> days = new HashMap<>();
        for (int i = 0; i < 7; i++) {
            days.put(MON.plusDays(i), new ArrayList<>());
        }
        days.get(MON).addAll(List.of(task("a", "09:00", "10:00"), task("b", "10:15", "11:15"),
                entry(EntryType.ROUTINE, "lunch", "12:00", "12:30"), task("c", "13:00", "13:30"),
                entry(EntryType.EVENT, "call", "15:00", "16:00")));
        days.get(TUE).add(task("c", "09:00", "09:30"));
        return days;
    }

    private static ScheduleEntry task(String name, String start, String end) {
        return entry(EntryType.TASK, name, start, end);
    }

    private static ScheduleEntry entry(EntryType type, String name, String start, String end) {
        return new ScheduleEntry(type, name, new TimeRange(LocalTime.parse(start), LocalTime.parse(end)), null);
    }

    private static Schedule schedule(Map<LocalDate, List<ScheduleEntry>> days) {
        return new Schedule(days, List.of(), List.of());
    }

    // Replaces the entry named `name` on `date` with `replacement` on `newDate`.
    private static Map<LocalDate, List<ScheduleEntry>> move(String name, LocalDate date, LocalDate newDate,
                                                            ScheduleEntry replacement) {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(date).removeIf(e -> e.name().equals(name));
        days.get(newDate).add(replacement);
        return days;
    }

    private static List<String> rules(Schedule schedule, LocalDateTime now) {
        return ScheduleVerifier.verify(PLAN, now, schedule).stream().map(ScheduleVerifier.Violation::rule).toList();
    }

    private static void assertReports(String rule, Map<LocalDate, List<ScheduleEntry>> days) {
        List<ScheduleVerifier.Violation> violations = ScheduleVerifier.verify(PLAN, NOW, schedule(days));
        assertTrue(violations.stream().anyMatch(v -> v.rule().equals(rule)), () -> "expected " + rule + " in " + violations);
    }

    @Test
    void acceptsTheCorrectSchedule() {
        assertEquals(List.of(), ScheduleVerifier.verify(PLAN, NOW, schedule(correctDays())));
    }

    @Test
    void taskOutsideAvailability() {
        assertReports("C3", move("a", MON, MON, task("a", "08:00", "09:00")));
    }

    @Test
    void taskOverARoutine() {
        assertReports("C3", move("c", MON, MON, task("c", "12:00", "12:30")));
    }

    @Test
    void taskOverAnEvent() {
        assertReports("C3", move("c", MON, MON, task("c", "15:30", "16:00")));
    }

    @Test
    void taskBeforeNow() {
        assertTrue(rules(schedule(correctDays()), MON.atTime(9, 30)).contains("C3"));
    }

    @Test
    void tasksOverlap() {
        assertReports("C4", move("c", MON, MON, task("c", "09:30", "10:00")));
    }

    @Test
    void wrongDuration() {
        assertReports("C2", move("a", MON, MON, task("a", "09:00", "09:45")));
    }

    @Test
    void missedDeadline() {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(MON).removeIf(e -> e.name().equals("a") || e.name().equals("b"));
        days.get(MON).add(task("a", "13:45", "14:45"));
        days.get(TUE).add(task("b", "10:00", "11:00"));
        assertEquals(List.of("C5"), rules(schedule(days), NOW));
    }

    @Test
    void dependencyEndsAfterTheTaskStarts() {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(MON).removeIf(e -> e.name().equals("a") || e.name().equals("b"));
        days.get(MON).addAll(List.of(task("b", "09:00", "10:00"), task("a", "10:30", "11:30")));
        assertEquals(List.of("C6"), rules(schedule(days), NOW));
    }

    @Test
    void dependencyNotPlaced() {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(MON).removeIf(e -> e.name().equals("a"));
        Schedule schedule = new Schedule(days, List.of(new UnscheduledTask("a", null, "no room", null)), List.of());
        assertEquals(List.of("C6"), rules(schedule, NOW));
    }

    @Test
    void occurrenceDropped() {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(TUE).clear();
        assertEquals(List.of("C1"), rules(schedule(days), NOW));
    }

    @Test
    void taskPlacedTwice() {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(TUE).add(task("b", "10:00", "11:00"));
        assertTrue(rules(schedule(days), NOW).contains("C1"));
    }

    @Test
    void placedAndAlsoUnscheduled() {
        Schedule schedule = new Schedule(correctDays(), List.of(new UnscheduledTask("a", null, "no room", null)), List.of());
        assertEquals(List.of("C1"), rules(schedule, NOW));
    }

    @Test
    void repeatingCopyOnTheWrongDay() {
        assertReports("C2", move("c", TUE, WED, task("c", "09:00", "09:30")));
    }

    @Test
    void ownBreakCut() {
        assertReports("C4", move("c", MON, MON, task("c", "11:30", "12:00")));
    }

    @Test
    void globalBreakCutWithoutWarning() {
        assertEquals(List.of("S1"), rules(schedule(move("c", MON, MON, task("c", "12:30", "13:00"))), NOW));
    }

    @Test
    void globalBreakCutWithWarning() {
        Schedule schedule = new Schedule(move("c", MON, MON, task("c", "12:30", "13:00")), List.of(),
                List.of(new ScheduleWarning("lunch", MON, "break shortened")));
        assertEquals(List.of(), rules(schedule, NOW));
    }

    @Test
    void routineMoved() {
        assertEquals(List.of("FIXED"), rules(schedule(move("lunch", MON, MON,
                entry(EntryType.ROUTINE, "lunch", "12:15", "12:45"))), NOW));
    }

    @Test
    void eventMissing() {
        Map<LocalDate, List<ScheduleEntry>> days = correctDays();
        days.get(MON).removeIf(e -> e.name().equals("call"));
        assertEquals(List.of("FIXED"), rules(schedule(days), NOW));
    }

    private static Stream<Arguments> everySchedulerOnPlans() throws IOException {
        Map<String, Scheduler> schedulers = Map.of("greedy", new GreedyScheduler(), "choco", new ChocoScheduler(),
                "hybrid", new HybridScheduler());
        Map<String, Plan> plans = Map.of("small", PLAN, "fullPlan.ls", build(load("fullPlan.ls")));
        List<Arguments> cases = new ArrayList<>();
        schedulers.forEach((schedulerName, scheduler) -> plans.forEach((planName, plan) ->
                cases.add(Arguments.of(schedulerName, planName, scheduler, plan))));
        return cases.stream();
    }

    @ParameterizedTest(name = "{0}: {1}")
    @MethodSource("everySchedulerOnPlans")
    void schedulersPassTheVerifier(String schedulerName, String planName, Scheduler scheduler, Plan plan) {
        assertEquals(List.of(), ScheduleVerifier.verify(plan, NOW, scheduler.schedule(plan, NOW)));
    }
}
