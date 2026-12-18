package com.lifescript.scheduler;

import com.lifescript.model.Plan;
import com.lifescript.model.TimeRange;
import org.junit.jupiter.api.Test;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Map;

import static com.lifescript.TestPlans.build;
import static org.junit.jupiter.api.Assertions.assertArrayEquals;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

// The benchmark's numbers, checked against values worked out by hand.
class BenchmarkMetricsTest {

    private static final LocalDate MON = LocalDate.parse("2026-10-05");
    private static final LocalDate TUE = MON.plusDays(1);

    private static final Plan PLAN = build("""
            plan: p
            period: 2026-10-05 to 2026-10-06

            availability:
                monday: 06:00-22:00
                tuesday: 06:00-22:00

            energy profile:
                default:
                    06:00-12:00: low
                    12:00-17:00: moderate
                    17:00-22:00: high

            tasks:
                task: a
                    duration: 1h
                    priority: high
                    effort: high

                task: b
                    duration: 2h
                    priority: medium
                    effort: high

                task: c
                    duration: 30m
                    priority: medium
                    effort: low

                task: d
                    duration: 1h
                    priority: critical
                    effort: moderate

                task: e
                    duration: 30m
                    priority: low
                    effort: low
                    repeats: monday, tuesday
            """);

    // a at high energy; b half low, half moderate; c at low energy. d and both copies of e are not placed.
    private static final Schedule SCHEDULE = new Schedule(
            Map.of(MON, List.of(task("a", "18:00", "19:00"), task("b", "11:00", "13:00"), task("c", "09:00", "09:30")),
                    TUE, List.of()),
            List.of(),
            List.of(new ScheduleWarning("a", MON, "ends at 19:00, only 30m before its deadline at 19:30"),
                    new ScheduleWarning("b", MON, ScheduleMessages.shortBreakWarning("b", Duration.ofMinutes(5)))));

    private static ScheduleEntry task(String name, String start, String end) {
        return new ScheduleEntry(EntryType.TASK, name, new TimeRange(LocalTime.parse(start), LocalTime.parse(end)), null);
    }

    @Test
    void countsPlacedAndAllOccurrencesPerPriority() {
        BenchmarkMetrics m = BenchmarkMetrics.of(PLAN, MON.atStartOfDay(), SCHEDULE);

        // critical, high, medium, low; e counts once per day it repeats on.
        assertArrayEquals(new int[]{0, 1, 2, 0}, m.placed());
        assertArrayEquals(new int[]{1, 1, 2, 2}, m.total());
        assertEquals(3, m.placedCount());
        assertEquals(6, m.totalCount());
        assertEquals(60 + 120 + 30, m.placedMinutes());
        assertEquals(60 + 120 + 30 + 60 + 2 * 30, m.totalMinutes());
    }

    @Test
    void measuresEnergyPerPlacedTask() {
        BenchmarkMetrics m = BenchmarkMetrics.of(PLAN, MON.atStartOfDay(), SCHEDULE);

        // a: high at high, 0. b: 1h low and 1h moderate, a tie, so the worse match for a high-effort task: low, 2.
        // c: low at low, 0.
        assertEquals(2, m.energyDistanceSum());
        assertEquals(2.0 / 3, m.meanEnergyDistance(), 1e-9);
        // Minutes at exactly the effort's level: a 60, b 0, c 30.
        assertEquals(90, m.matchingMinutes());
        assertEquals(90.0 / 210, m.matchingShare(), 1e-9);
    }

    @Test
    void separatesDeadlineAndBreakWarnings() {
        BenchmarkMetrics m = BenchmarkMetrics.of(PLAN, MON.atStartOfDay(), SCHEDULE);

        assertEquals(1, m.deadlineWarnings());
        assertEquals(1, m.breakWarnings());
    }

    @Test
    void skipsRepeatingCopiesBeforeNow() {
        BenchmarkMetrics m = BenchmarkMetrics.of(PLAN, LocalDateTime.of(TUE, LocalTime.MIDNIGHT), SCHEDULE);

        assertArrayEquals(new int[]{1, 1, 2, 1}, m.total());
    }

    @Test
    void comparesPlacementByPriorityFirst() {
        BenchmarkMetrics oneCritical = new BenchmarkMetrics(new int[]{1, 0, 0, 0}, new int[4], 0, 0, 0, 0, 0, 0);
        BenchmarkMetrics manyLower = new BenchmarkMetrics(new int[]{0, 5, 5, 5}, new int[4], 0, 0, 0, 0, 0, 0);
        BenchmarkMetrics oneMoreLow = new BenchmarkMetrics(new int[]{0, 5, 5, 6}, new int[4], 0, 0, 0, 0, 0, 0);

        assertTrue(oneCritical.comparePlacedTo(manyLower) > 0);
        assertTrue(oneMoreLow.comparePlacedTo(manyLower) > 0);
        assertEquals(0, manyLower.comparePlacedTo(manyLower));
    }

    @Test
    void breaksATieForTheLowEffortTowardsHighEnergy() {
        // A low-effort task half at moderate, half at high: the worse match is high, distance 2.
        Schedule schedule = new Schedule(Map.of(MON, List.of(task("c", "16:30", "17:30")), TUE, List.of()),
                List.of(), List.of());

        assertEquals(2, BenchmarkMetrics.of(PLAN, MON.atStartOfDay(), schedule).energyDistanceSum());
    }
}
