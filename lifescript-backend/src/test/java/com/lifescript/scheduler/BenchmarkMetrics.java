package com.lifescript.scheduler;

import com.lifescript.model.EnergyLevel;
import com.lifescript.model.Plan;
import com.lifescript.model.Priority;
import com.lifescript.model.Task;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

// Schedule quality, computed without scheduler code. Counts are per priority (critical first), a repeating task
// once per day. Energy per placed task: the majority level (ties as in Chapter 3), its distance from the effort
// (0-2), and the minutes at exactly the effort's level. Averaged per placed task, so placing more isn't penalized.
public record BenchmarkMetrics(int[] placed, int[] total, int placedMinutes, int totalMinutes,
                               int energyDistanceSum, int matchingMinutes, int deadlineWarnings, int breakWarnings) {

    public static BenchmarkMetrics of(Plan plan, LocalDateTime now, Schedule schedule) {
        int[] placed = new int[Priority.values().length];
        int[] total = new int[Priority.values().length];
        int totalMinutes = 0;
        for (Task task : plan.tasks()) {
            int copies = task.repeatDays().isEmpty() ? 1 : (int) plan.period().start()
                    .datesUntil(plan.period().end().plusDays(1))
                    .filter(d -> task.repeatDays().contains(d.getDayOfWeek()) && !d.isBefore(now.toLocalDate())).count();
            total[task.priority().ordinal()] += copies;
            totalMinutes += copies * (int) task.duration().toMinutes();
        }
        Map<String, Task> tasks = new HashMap<>();
        plan.tasks().forEach(task -> tasks.put(task.name(), task));
        int placedMinutes = 0;
        int distance = 0;
        int matching = 0;
        for (Map.Entry<LocalDate, List<ScheduleEntry>> day : schedule.days().entrySet()) {
            for (ScheduleEntry entry : day.getValue()) {
                if (entry.type() != EntryType.TASK) {
                    continue;
                }
                Task task = tasks.get(entry.name());
                placed[task.priority().ordinal()]++;
                int start = entry.timeRange().startTime().toSecondOfDay() / 60;
                int end = LocalTime.MIDNIGHT.equals(entry.timeRange().endTime()) ? 1440
                        : entry.timeRange().endTime().toSecondOfDay() / 60;
                placedMinutes += end - start;
                int[] minutesAt = new int[EnergyLevel.values().length];
                for (int minute = start; minute < end; minute++) {
                    minutesAt[plan.energyAt(day.getKey().getDayOfWeek(), LocalTime.of(minute / 60, minute % 60)).ordinal()]++;
                }
                EnergyLevel level = majority(minutesAt, task.effort());
                distance += Math.abs(level.ordinal() - task.effort().ordinal());
                matching += minutesAt[task.effort().ordinal()];
            }
        }
        int breakWarnings = (int) schedule.warnings().stream().filter(w -> w.message().contains("break after")).count();
        return new BenchmarkMetrics(placed, total, placedMinutes, totalMinutes, distance, matching,
                schedule.warnings().size() - breakWarnings, breakWarnings);
    }

    private static EnergyLevel majority(int[] minutesAt, EnergyLevel effort) {
        EnergyLevel best = null;
        for (EnergyLevel level : EnergyLevel.values()) {
            if (best == null || better(level, best, minutesAt, effort)) {
                best = level;
            }
        }
        return best;
    }

    // More minutes wins; on a tie the worse match for the task, then the lower level (LOW is declared last).
    private static boolean better(EnergyLevel a, EnergyLevel b, int[] minutesAt, EnergyLevel effort) {
        if (minutesAt[a.ordinal()] != minutesAt[b.ordinal()]) {
            return minutesAt[a.ordinal()] > minutesAt[b.ordinal()];
        }
        int distanceA = Math.abs(a.ordinal() - effort.ordinal());
        int distanceB = Math.abs(b.ordinal() - effort.ordinal());
        if (distanceA != distanceB) {
            return distanceA > distanceB;
        }
        return a.ordinal() > b.ordinal();
    }

    public int placedCount() {
        return Arrays.stream(placed).sum();
    }

    public int totalCount() {
        return Arrays.stream(total).sum();
    }

    // The objective's first criterion: more critical tasks first, then more high ones, and so on.
    public int comparePlacedTo(BenchmarkMetrics other) {
        return Arrays.compare(placed, other.placed);
    }

    public double meanEnergyDistance() {
        return placedCount() == 0 ? 0 : (double) energyDistanceSum / placedCount();
    }

    public double matchingShare() {
        return placedMinutes == 0 ? 0 : (double) matchingMinutes / placedMinutes;
    }
}
