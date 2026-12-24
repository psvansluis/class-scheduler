<template>
  <Card
    class="course-card py-4 gap-3 rounded-lg shadow-xs border-border"
    :style="cardStyle"
  >
    <CollapsibleCardHeader
      :title="label"
      :expanded="isExpanded"
      :content-id="contentId"
      :summary="[
        `${properties.skills.size} ${properties.skills.size === 1 ? 'skill' : 'skills'}`,
        `${properties.facilities.size} ${properties.facilities.size === 1 ? 'facility' : 'facilities'}`,
        `${classCount} ${classCount === 1 ? 'class' : 'classes'}/week`,
        `${enabledConstraintCount} ${enabledConstraintCount === 1 ? 'constraint' : 'constraints'}`,
      ]"
      @update:expanded="isExpanded = $event"
    >
      <template #actions>
        <Button
          variant="ghost"
          size="icon-xs"
          class="shrink-0 opacity-70 hover:opacity-100 hover:text-destructive hover:bg-destructive/10"
          :aria-label="`Remove course ${label}`"
          @click="$emit('remove')"
        >
          <PhX :size="14" weight="bold" />
        </Button>
      </template>
    </CollapsibleCardHeader>
    <CardContent v-show="isExpanded" :id="contentId" class="px-4 space-y-3">
      <SkillSelector
        id="course-skill-selector"
        label="Required Skills"
        :available-skills="availableSkills"
        :model-value="properties.skills"
        @update:model-value="onUpdateSkills"
      />

      <div class="space-y-1.5 pt-1 border-t border-border/40">
        <div class="flex items-center justify-between">
          <NumericStepper
            id="course-class-count-field"
            label="Classes per week"
            test-id="class-count"
            :model-value="classCount"
            :min="1"
            :max="10"
            @update:model-value="updateClassCount"
          >
            <template #label>
              <Label
                class="text-sm font-medium opacity-80"
                for="course-class-count-field"
              >
                Classes / Week
              </Label>
            </template>
          </NumericStepper>
        </div>
      </div>

      <FacilitySelector
        id="course-facility-selector"
        label="Room facilities"
        :available-facilities="availableFacilities"
        :model-value="properties.facilities"
        @update:model-value="onUpdateFacilities"
      />

      <CourseConstraints :class-count="classCount" :fields="constraintFields" />
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { slugToLabel } from "../functions/slugify";
import type { PrologSlug } from "../types/slugLabel";
import type { CourseConstraint, CourseProperties } from "../types/form";
import { useSlugStyle } from "@/functions/useSlugStyle";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PhX } from "@phosphor-icons/vue";
import CollapsibleCardHeader from "./CollapsibleCardHeader.vue";

import SkillSelector from "./SkillSelector.vue";
import FacilitySelector from "./FacilitySelector.vue";
import CourseConstraints from "./CourseConstraints.vue";
import NumericStepper from "./NumericStepper.vue";

const props = defineProps<{
  slug: PrologSlug<"course">;
  properties: CourseProperties;
  availableSkills: Set<PrologSlug<"skill">>;
  availableFacilities: Set<PrologSlug<"facility">>;
}>();

const emit = defineEmits<{
  (e: "remove"): void;
  (e: "updateProperties", properties: CourseProperties): void;
}>();

const isExpanded = ref(true);
const contentId = `course-card-content-${useId()}`;

const classCount = computed(() => props.properties.classCount ?? 1);
const constraints = computed(
  (): CourseConstraint[] => props.properties.constraints ?? [],
);
const enabledConstraintCount = computed(() => constraints.value.length);

const blockLength = computed(
  () =>
    constraints.value.find((c) => c.type === "successive")?.blockLength ?? 2,
);
const dayGap = computed(
  () => constraints.value.find((c) => c.type === "min_day_gap")?.gap ?? 0,
);
const constraintFields = computed(() => [
  {
    type: "successive" as const,
    label: "Consecutive classes per block",
    testId: "block-length",
    id: `course-${props.slug}-block-length`,
    value: blockLength.value,
    enabled: constraints.value.some((c) => c.type === "successive"),
    min: 2,
    max: classCount.value,
    toggle: toggleSuccessive,
    update: updateSuccessiveLength,
  },
  {
    type: "min_day_gap" as const,
    label: "Full days between blocks",
    testId: "day-gap",
    id: `course-${props.slug}-day-gap`,
    value: dayGap.value,
    enabled: constraints.value.some((c) => c.type === "min_day_gap"),
    min: 0,
    max: 4,
    toggle: toggleDayGap,
    update: updateDayGap,
  },
]);

const updateProperties = (properties: Partial<CourseProperties>) =>
  emit("updateProperties", { ...props.properties, ...properties });

const onUpdateSkills = (skills: Set<PrologSlug<"skill">>) =>
  updateProperties({
    skills,
    classCount: classCount.value,
    constraints: constraints.value,
  });

const onUpdateFacilities = (facilities: Set<PrologSlug<"facility">>) =>
  updateProperties({ facilities });

const updateClassCount = (newCount: number | undefined) => {
  if (newCount === undefined) return;
  const newConstraints = newCount < 2 ? [] : constraints.value;
  updateProperties({
    classCount: newCount,
    constraints: newConstraints,
  });
};

const replaceConstraint = (nextConstraint: CourseConstraint) => {
  const nextConstraints = constraints.value.filter(
    (constraint) => constraint.type !== nextConstraint.type,
  );
  nextConstraints.push(nextConstraint);
  updateProperties({ constraints: nextConstraints });
};

const removeConstraint = (type: CourseConstraint["type"]) =>
  updateProperties({
    constraints: constraints.value.filter(
      (constraint) => constraint.type !== type,
    ),
  });

const updateSuccessiveLength = (newValue: number | undefined) => {
  if (newValue === undefined || !Number.isFinite(newValue)) return;
  replaceConstraint({
    type: "successive",
    blockLength: Math.min(Math.max(Math.trunc(newValue), 2), classCount.value),
  });
};

const updateDayGap = (newValue: number | undefined) => {
  if (newValue === undefined || !Number.isFinite(newValue)) return;
  replaceConstraint({
    type: "min_day_gap",
    gap: Math.min(Math.max(Math.trunc(newValue), 0), 4),
  });
};

const toggleSuccessive = (enabled: boolean) =>
  enabled
    ? replaceConstraint({ type: "successive", blockLength: blockLength.value })
    : removeConstraint("successive");

const toggleDayGap = (enabled: boolean) =>
  enabled
    ? replaceConstraint({ type: "min_day_gap", gap: dayGap.value })
    : removeConstraint("min_day_gap");

const label = computed(() => slugToLabel(props.slug).label);
const slugToStyle = useSlugStyle();
const cardStyle = computed(() => slugToStyle(props.slug, "course"));
</script>
