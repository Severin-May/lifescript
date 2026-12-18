package com.lifescript.scheduler;

import com.lifescript.model.Plan;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

import java.util.List;

import static com.lifescript.TestPlans.build;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

// The benchmark's plans must be valid, reproducible, close to the requested tightness, and, when planted, really
// solvable: the planted schedule passes the independent verifier.
class BenchmarkPlansTest {

    @ParameterizedTest(name = "{0} tasks, tightness {1}, planted {2}, {3} days")
    @CsvSource({"10, 0.8, true, 7", "20, 0.8, true, 7", "40, 0.8, true, 7", "20, 0.5, true, 7", "20, 0.95, true, 7",
            "20, 1.3, false, 7", "8, 1.3, false, 3"})
    void plansAreValidReproducibleAndSolvable(int tasks, double tightness, boolean planted, int days) {
        for (long seed = 1; seed <= 10; seed++) {
            BenchmarkPlans.Spec spec = new BenchmarkPlans.Spec(tasks, tightness, planted, seed, days);
            BenchmarkPlans.Generated generated = BenchmarkPlans.generate(spec);
            assertEquals(generated.text(), BenchmarkPlans.generate(spec).text(), "same seed, same plan");
            Plan plan = build(generated.text());
            BenchmarkPlans.Stats stats = generated.stats();
            assertTrue(Math.abs(stats.tightness() - tightness) <= 0.1 * tightness,
                    () -> spec.name() + " has tightness " + stats.tightness());
            if (planted) {
                assertEquals(stats.occurrences(), generated.planted().size(), spec.name() + ": every occurrence planted");
                assertEquals(List.of(), ScheduleVerifier.verify(plan, BenchmarkPlans.NOW,
                        BenchmarkPlans.plantedSchedule(plan, generated.planted())), spec.name());
            }
        }
    }
}
