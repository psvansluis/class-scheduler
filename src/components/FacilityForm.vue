<template>
  <div id="facility-form" class="space-y-4">
    <h3 class="text-lg font-semibold tracking-tight text-foreground">
      Facilities
    </h3>

    <NameInput
      id="facility-name-input"
      v-model="rawInput"
      v-model:valid="isValid"
      placeholder="Facility name"
      @enter-pressed="commit"
      @button-pressed="commit"
    />

    <div v-if="facilities.size > 0" class="space-y-2 pt-2">
      <h4 class="text-sm font-medium text-muted-foreground">
        Registered Facilities
      </h4>
      <div class="flex flex-wrap gap-1.5 pt-1">
        <FacilityPill
          v-for="slug in facilities"
          :key="slug"
          :slug="slug"
          removable
          @remove-facility="$emit('removeFacility', slug)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import NameInput from "./NameInput.vue";
import FacilityPill from "./FacilityPill.vue";
import { labelToSlug } from "../functions/slugify";
import type { HumanLabel, PrologSlug } from "../types/slugLabel";

defineProps<{
  facilities: Set<PrologSlug<"facility">>;
}>();

const emit = defineEmits<{
  (e: "addFacility", slug: PrologSlug<"facility">): void;
  (e: "removeFacility", slug: PrologSlug<"facility">): void;
}>();

const rawInput = ref("");
const isValid = ref(false);

const commit = () => {
  if (!isValid.value) return;
  try {
    emit("addFacility", labelToSlug(rawInput.value as HumanLabel, "facility"));
    rawInput.value = "";
  } catch (err) {
    console.error(err);
  }
};
</script>
