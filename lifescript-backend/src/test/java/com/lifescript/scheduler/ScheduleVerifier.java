package com.lifescript.scheduler;

import com.lifescript.model.Activity;
import com.lifescript.model.Event;
import com.lifescript.model.Plan;
import com.lifescript.model.Routine;
import com.lifescript.model.Task;
import com.lifescript.model.TimeRange;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

// Checks a schedule against thesis Chapter 3: C1-C6, unchanged routines and events (FIXED), and warnings for
// shortened global breaks (S1). Calls no scheduler code. Times are seconds of the day; midnight as an end is 86400.
public final class ScheduleVerifier {

    public record Violation(String rule, String message) {
        @Override
        public String toString() {
            return rule + ": " + message;
        }
    }

    private static final int DAY = 24 * 60 * 60;

    private record Interval(int start, int end) {
        boolean contains(Interval other) {
            return start <= other.start && other.end <= end;
        }

        boolean overlaps(Interval other) {
            return start < other.end && other.start < end;
        }

        @Override
        public String toString() {
            return clock(start) + "-" + clock(end);
        }
    }

    // A one-off task has no date; a repeating copy has its day.
    private record Key(String name, LocalDate date) {
        @Override
        public String toString() {
            return date == null ? name : name + " on " + date;
        }
    }

    private record Placed(Key key, Task task, LocalDate date, Interval time) {
        LocalDateTime start() {
            return date.atStartOfDay().plusSeconds(time.start);
        }

        LocalDateTime end() {
            return date.atStartOfDay().plusSeconds(time.end);
        }
    }

    private ScheduleVerifier() {
    }

    public static List<Violation> verify(Plan plan, LocalDateTime now, Schedule schedule) {
        return new Check(plan, now, schedule).run();
    }

    private static final class Check {
        private final Plan plan;
        private final LocalDateTime now;
        private final Schedule schedule;
        private final Map<String, Task> tasks = new HashMap<>();
        private final List<Violation> violations = new ArrayList<>();

        Check(Plan plan, LocalDateTime now, Schedule schedule) {
            this.plan = plan;
            this.now = now;
            this.schedule = schedule;
            plan.tasks().forEach(task -> tasks.put(task.name(), task));
        }

        List<Violation> run() {
            fixedCommitmentsUnchanged();
            Map<Key, Placed> placed = placedTasks();
            everyOccurrenceOnce(placed);
            for (Placed task : placed.values()) {
                inFreeTime(task);
                meetsDeadline(task);
                dependenciesFirst(task, placed);
            }
            noOverlapsAndBreaks();
            return violations;
        }

        private void report(String rule, String message) {
            violations.add(new Violation(rule, message));
        }

        // FIXED: the days are the period's, and each holds exactly its routines and events, at their times.
        private void fixedCommitmentsUnchanged() {
            Set<LocalDate> expectedDays = new HashSet<>(plan.period().start().datesUntil(plan.period().end().plusDays(1)).toList());
            if (!expectedDays.equals(schedule.days().keySet())) {
                report("FIXED", "schedule days " + schedule.days().keySet() + " are not the period's " + plan.period());
            }
            for (LocalDate date : expectedDays) {
                Set<String> expected = new HashSet<>();
                for (Routine routine : plan.routines()) {
                    if (routine.repeatDays().contains(date.getDayOfWeek())) {
                        expected.add("ROUTINE " + routine.name() + " " + routineTime(routine));
                    }
                }
                for (Event event : plan.events()) {
                    if (event.date().equals(date)) {
                        expected.add("EVENT " + event.name() + " " + interval(event.timeRange()));
                    }
                }
                Set<String> actual = new HashSet<>();
                for (ScheduleEntry entry : schedule.days().getOrDefault(date, List.of())) {
                    if (entry.type() == EntryType.ROUTINE || entry.type() == EntryType.EVENT) {
                        actual.add(entry.type() + " " + entry.name() + " " + interval(entry.timeRange()));
                    }
                }
                if (!expected.equals(actual)) {
                    report("FIXED", "on " + date + " expected " + expected + " but found " + actual);
                }
            }
        }

        // C1 (part) and C2: every TASK entry is a known task, placed once, as one block of its duration on one day.
        private Map<Key, Placed> placedTasks() {
            Map<Key, Placed> placed = new HashMap<>();
            schedule.days().forEach((date, entries) -> {
                for (ScheduleEntry entry : entries) {
                    if (entry.type() != EntryType.TASK) {
                        continue;
                    }
                    Task task = tasks.get(entry.name());
                    if (task == null) {
                        report("C1", "placed task '" + entry.name() + "' on " + date + " is not in the plan");
                        continue;
                    }
                    Interval time = interval(entry.timeRange());
                    if (time.end <= time.start) {
                        report("C2", entry.name() + " on " + date + " " + time + " is not one block within the day");
                    }
                    if (time.end - time.start != task.duration().toSeconds()) {
                        report("C2", entry.name() + " on " + date + " lasts " + Duration.ofSeconds(time.end - time.start)
                                + " instead of " + task.duration());
                    }
                    boolean repeating = !task.repeatDays().isEmpty();
                    if (repeating && !task.repeatDays().contains(date.getDayOfWeek())) {
                        report("C2", "repeating task " + entry.name() + " is placed on " + date + ", not one of its days");
                    }
                    Key key = new Key(entry.name(), repeating ? date : null);
                    if (placed.put(key, new Placed(key, task, date, time)) != null) {
                        report("C1", key + " is placed more than once");
                    }
                }
            });
            return placed;
        }

        // C1: each occurrence is placed or unscheduled, exactly once. A one-off task is one occurrence; a repeating
        // task one per matching date of the period from today on.
        private void everyOccurrenceOnce(Map<Key, Placed> placed) {
            Set<Key> expected = new HashSet<>();
            for (Task task : plan.tasks()) {
                if (task.repeatDays().isEmpty()) {
                    expected.add(new Key(task.name(), null));
                    continue;
                }
                for (LocalDate date = plan.period().start(); !date.isAfter(plan.period().end()); date = date.plusDays(1)) {
                    if (task.repeatDays().contains(date.getDayOfWeek()) && !date.isBefore(now.toLocalDate())) {
                        expected.add(new Key(task.name(), date));
                    }
                }
            }
            Map<Key, Integer> seen = new HashMap<>();
            placed.keySet().forEach(key -> seen.merge(key, 1, Integer::sum));
            for (UnscheduledTask unscheduled : schedule.unscheduled()) {
                seen.merge(new Key(unscheduled.name(), unscheduled.date()), 1, Integer::sum);
            }
            for (Key key : expected) {
                int count = seen.getOrDefault(key, 0);
                if (count == 0) {
                    report("C1", key + " is neither placed nor unscheduled");
                } else if (count > 1) {
                    report("C1", key + " is both placed and unscheduled, or unscheduled twice");
                }
            }
            for (Key key : seen.keySet()) {
                if (!expected.contains(key)) {
                    report("C1", key + " is not an occurrence of the plan");
                }
            }
        }

        // C3: inside one interval of the day's free time (availability minus routines and events, not before now).
        // C4 (part): a task's own break must lie in free time too, up to midnight.
        private void inFreeTime(Placed task) {
            List<Interval> free = freeTime(task.date);
            Interval time = task.time;
            if (!free.stream().anyMatch(range -> range.contains(time))) {
                report("C3", task.key + " " + time + " is not inside free time " + free);
                return;
            }
            if (task.task.taskBreak() != null && !task.task.taskBreak().isZero()) {
                Interval withBreak = new Interval(time.start, (int) Math.min(DAY, time.end + task.task.taskBreak().toSeconds()));
                if (!free.stream().anyMatch(range -> range.contains(withBreak))) {
                    report("C4", "the break after " + task.key + " " + time + " is not free time " + free);
                }
            }
        }

        private List<Interval> freeTime(LocalDate date) {
            List<Interval> free = new ArrayList<>();
            for (TimeRange range : plan.availability().getOrDefault(date.getDayOfWeek(), List.of())) {
                free.add(interval(range));
            }
            for (Routine routine : plan.routines()) {
                if (routine.repeatDays().contains(date.getDayOfWeek())) {
                    free = minus(free, routineTime(routine));
                }
            }
            for (Event event : plan.events()) {
                if (event.date().equals(date)) {
                    free = minus(free, interval(event.timeRange()));
                }
            }
            if (date.isBefore(now.toLocalDate())) {
                return List.of();
            }
            if (date.equals(now.toLocalDate())) {
                free = minus(free, new Interval(0, now.toLocalTime().toSecondOfDay()));
            }
            return free;
        }

        private static List<Interval> minus(List<Interval> ranges, Interval taken) {
            List<Interval> result = new ArrayList<>();
            for (Interval range : ranges) {
                if (!range.overlaps(taken)) {
                    result.add(range);
                    continue;
                }
                if (range.start < taken.start) {
                    result.add(new Interval(range.start, taken.start));
                }
                if (taken.end < range.end) {
                    result.add(new Interval(taken.end, range.end));
                }
            }
            return result;
        }

        // C5.
        private void meetsDeadline(Placed task) {
            LocalDateTime deadline = task.task.deadline();
            if (deadline != null && task.end().isAfter(deadline)) {
                report("C5", task.key + " ends " + task.end() + ", after its deadline " + deadline);
            }
        }

        // C6: dependencies (always one-off tasks) are placed and end before the task starts, also across days.
        private void dependenciesFirst(Placed task, Map<Key, Placed> placed) {
            for (String dependency : task.task.dependencies()) {
                Placed before = placed.get(new Key(dependency, null));
                if (before == null) {
                    report("C6", task.key + " is placed but its dependency " + dependency + " is not");
                } else if (before.end().isAfter(task.start())) {
                    report("C6", task.key + " starts " + task.start() + " before its dependency " + dependency
                            + " ends " + before.end());
                }
            }
        }

        // C4: tasks don't overlap, and nothing starts during a task's own break. S1: if something starts during a
        // global break (after a task without its own break, or after a routine or event, when a task is involved),
        // the schedule has a warning for the earlier entry on that day.
        private void noOverlapsAndBreaks() {
            schedule.days().forEach((date, entries) -> {
                List<ScheduleEntry> inOrder = entries.stream().filter(e -> e.type() != EntryType.BREAK)
                        .sorted(Comparator.comparingInt(e -> interval(e.timeRange()).start)).toList();
                for (int i = 0; i < inOrder.size(); i++) {
                    for (int j = i + 1; j < inOrder.size(); j++) {
                        ScheduleEntry a = inOrder.get(i);
                        ScheduleEntry b = inOrder.get(j);
                        boolean eitherTask = a.type() == EntryType.TASK || b.type() == EntryType.TASK;
                        if (eitherTask && interval(a.timeRange()).overlaps(interval(b.timeRange()))) {
                            report("C4", a.name() + " " + interval(a.timeRange()) + " and " + b.name() + " "
                                    + interval(b.timeRange()) + " overlap on " + date);
                        }
                    }
                }
                for (int i = 0; i + 1 < inOrder.size(); i++) {
                    breakKept(date, inOrder.get(i), inOrder.get(i + 1));
                }
            });
        }

        private void breakKept(LocalDate date, ScheduleEntry earlier, ScheduleEntry later) {
            if (earlier.type() != EntryType.TASK && later.type() != EntryType.TASK) {
                return;
            }
            Task earlierTask = earlier.type() == EntryType.TASK ? tasks.get(earlier.name()) : null;
            boolean ownBreak = earlierTask != null && earlierTask.taskBreak() != null;
            Duration length = ownBreak ? earlierTask.taskBreak() : plan.globalBreak();
            int end = interval(earlier.timeRange()).end;
            int freeFrom = (int) Math.min(DAY, end + length.toSeconds());
            int next = interval(later.timeRange()).start;
            if (next >= freeFrom || next < end) {
                return;
            }
            if (ownBreak) {
                report("C4", later.name() + " starts at " + clock(next) + " during the break after "
                        + earlier.name() + " on " + date);
                return;
            }
            boolean warned = schedule.warnings().stream()
                    .anyMatch(w -> w.date().equals(date) && w.name().equals(earlier.name()));
            if (!warned) {
                report("S1", "the break after " + earlier.name() + " on " + date + " is shortened by "
                        + later.name() + " without a warning");
            }
        }

        private static Interval routineTime(Routine routine) {
            long seconds = 0;
            for (Activity activity : routine.activities()) {
                seconds += activity.duration().toSeconds();
            }
            int start = routine.startTime().toSecondOfDay();
            return new Interval(start, (int) (start + seconds));
        }
    }

    // A range's end of 00:00 is midnight at the end of the day.
    private static Interval interval(TimeRange range) {
        int start = range.startTime().toSecondOfDay();
        int end = LocalTime.MIDNIGHT.equals(range.endTime()) ? DAY : range.endTime().toSecondOfDay();
        return new Interval(start, end);
    }

    private static String clock(int seconds) {
        return seconds == DAY ? "24:00" : LocalTime.ofSecondOfDay(seconds).toString();
    }
}
