<template>
  <div class="flex flex-col gap-2 max-w-sm">
    <Label
      v-if="label"
      :for="selectorId"
      class="text-sm font-medium opacity-80"
      @click.prevent="isOpen = true"
      >{{ label }}</Label
    >
    <Select
      v-model="pendingSelection"
      v-model:open="isOpen"
      :disabled="availableFacilities.size === 0"
      @update:model-value="addSelected"
    >
      <SelectTrigger :id="selectorId" class="w-full">
        <SelectValue
          :placeholder="
            availableFacilities.size === 0
              ? 'No facilities defined yet'
              : 'Choose a facility…'
          "
        />
      </SelectTrigger>

      <SelectContent>
        <SelectItem
          v-for="slug in availableFacilities"
          :key="slug"
          :value="slug"
          :disabled="modelValue.has(slug)"
        >
          {{ slugToLabel(slug).label }}
        </SelectItem>
      </SelectContent>
    </Select>

    <div
      v-if="modelValue.size > 0"
      class="flex flex-wrap gap-1 mt-1 min-h-[2rem]"
    >
      <FacilityPill
        v-for="slug in modelValue"
        :key="slug"
        :slug="slug"
        removable
        @remove-facility="removeSelected(slug)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { slugToLabel } from "../functions/slugify";
import type { PrologSlug } from "../types/slugLabel";
import FacilityPill from "./FacilityPill.vue";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";

const props = defineProps<{
  availableFacilities: Set<PrologSlug<"facility">>;
  id?: string;
  label?: string;
}>();

const generatedId = useId();
const selectorId = computed(() => props.id ?? generatedId);

const modelValue = defineModel<Set<PrologSlug<"facility">>>({
  default: () => new Set(),
});

const isOpen = ref(false);
const pendingSelection = ref<PrologSlug<"facility"> | null>(null);

const addSelected = () => {
  if (pendingSelection.value) {
    const next = new Set(modelValue.value);
    next.add(pendingSelection.value);
    modelValue.value = next;
    pendingSelection.value = null;
  }
};

const removeSelected = (slug: PrologSlug<"facility">) => {
  const next = new Set(modelValue.value);
  next.delete(slug);
  modelValue.value = next;
};
</script>
