import { test } from "node:test";
import assert from "node:assert/strict";
import { activitySelection, weightedActivitySelection } from "./activity_selection.js";

test("classic activity selection", () => {
  const activities = [
    {start:1, end:4},
    {start:3, end:5},
    {start:0, end:6},
    {start:5, end:7},
    {start:3, end:8},
    {start:5, end:9},
    {start:6, end:10},
    {start:8, end:11},
    {start:8, end:12},
    {start:2, end:13},
    {start:12, end:14},
  ];
  const selected = activitySelection(activities);
  assert.equal(selected.length, 4);
});

test("non-overlapping activities all selected", () => {
  const activities = [{start:0,end:1},{start:2,end:3},{start:4,end:5}];
  const selected = activitySelection(activities);
  assert.equal(selected.length, 3);
});

test("weighted activity selection", () => {
  const activities = [
    {start:0, end:3, weight:3},
    {start:1, end:4, weight:2},
    {start:3, end:6, weight:4},
    {start:0, end:6, weight:7},
  ];
  const maxWeight = weightedActivitySelection(activities);
  assert.equal(maxWeight, 7); // pick {0-6, w=7} or {0-3 + 3-6, w=7}
});
