<template>
  <div class="space-y-1.5 pt-1 border-t border-border/40">
    <div class="flex items-center justify-between">
      <span class="text-sm font-medium opacity-80">Constraints</span>
      <span
        v-if="classCount < 2"
        class="text-[10px] text-muted-foreground italic"
      >
        Requires 2+ classes
      </span>
    </div>
    <div class="grid grid-cols-1 gap-2 pt-0.5">
      <div v-for="constraint in fields" :key="constraint.type">
        <CourseConstraintField
          :id="constraint.id"
          :label="constraint.label"
          :test-id="constraint.testId"
          :enabled="constraint.enabled"
          :model-value="constraint.value"
          :min="constraint.min"
          :max="constraint.max"
          :disabled="classCount < 2"
          @update:enabled="constraint.toggle"
          @update:model-value="constraint.update"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import CourseConstraintField from "./CourseConstraintField.vue";

export interface CourseConstraintFieldModel {
  type: string;
  label: string;
  testId: string;
  id: string;
  value: number;
  enabled: boolean;
  min: number;
  max: number;
  toggle: (enabled: boolean) => void;
  update: (value: number | undefined) => void;
}

defineProps<{
  classCount: number;
  fields: CourseConstraintFieldModel[];
}>();
</script>
