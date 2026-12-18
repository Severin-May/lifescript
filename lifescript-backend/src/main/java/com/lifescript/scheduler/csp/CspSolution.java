package com.lifescript.scheduler.csp;

import java.time.Duration;

// starts[i]: where item i starts (minutes, see CspProblem), or NOT_PLACED.
// provenLevels: how many of the objective's levels, from the first (priority placement) on, the solver proved
// best; a level counts only if the ones before it are proven too.
public record CspSolution(int[] starts, int provenLevels, Duration solveTime) {

    public static final int NOT_PLACED = -1;
    public static final int LEVELS = 4;

    // No better solution exists: every level proven.
    public boolean optimal() {
        return provenLevels == LEVELS;
    }

    public boolean isPlaced(int item) {
        return starts[item] != NOT_PLACED;
    }
}
