<template>
  <Card
    class="room-card py-4 gap-3 rounded-lg shadow-xs border-border"
    :style="cardStyle"
  >
    <CollapsibleCardHeader
      :title="label"
      :expanded="isExpanded"
      :content-id="contentId"
      :summary="[
        `${properties.capacity} ${properties.capacity === 1 ? 'seat' : 'seats'}`,
        `${properties.facilities.size} ${properties.facilities.size === 1 ? 'facility' : 'facilities'}`,
      ]"
      @update:expanded="isExpanded = $event"
    >
      <template #actions>
        <Button
          variant="ghost"
          size="icon-xs"
          class="shrink-0 opacity-70 hover:opacity-100 hover:text-destructive hover:bg-destructive/10"
          :aria-label="`Remove room ${label}`"
          @click="$emit('remove')"
        >
          <PhX :size="14" weight="bold" />
        </Button>
      </template>
    </CollapsibleCardHeader>
    <CardContent v-show="isExpanded" :id="contentId" class="px-4 space-y-3">
      <NumericStepper
        :id="capacityId"
        label="Capacity"
        test-id="room-capacity"
        :model-value="properties.capacity"
        :min="1"
        :max="200"
        @update:model-value="updateCapacity"
      >
        <template #label>
          <Label class="text-sm font-medium opacity-80" :for="capacityId">
            Capacity
          </Label>
        </template>
      </NumericStepper>

      <FacilitySelector
        id="room-facility-selector"
        label="Facilities"
        :available-facilities="availableFacilities"
        :model-value="properties.facilities"
        @update:model-value="onUpdateFacilities"
      />
    </CardContent>
  </Card>
</template>

<script setup lang="ts">
import { computed, ref, useId } from "vue";
import { slugToLabel } from "../functions/slugify";
import type { PrologSlug } from "../types/slugLabel";
import type { RoomProperties } from "../types/form";
import { useSlugStyle } from "@/functions/useSlugStyle";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { PhX } from "@phosphor-icons/vue";
import CollapsibleCardHeader from "./CollapsibleCardHeader.vue";
import FacilitySelector from "./FacilitySelector.vue";
import NumericStepper from "./NumericStepper.vue";

const props = defineProps<{
  slug: PrologSlug<"room">;
  properties: RoomProperties;
  availableFacilities: Set<PrologSlug<"facility">>;
}>();

const emit = defineEmits<{
  (e: "remove"): void;
  (e: "updateProperties", properties: RoomProperties): void;
}>();

const isExpanded = ref(true);
const contentId = `room-card-content-${useId()}`;
const capacityId = `room-capacity-${useId()}`;

const updateProperties = (properties: Partial<RoomProperties>) =>
  emit("updateProperties", { ...props.properties, ...properties });

const updateCapacity = (capacity: number | undefined) => {
  if (capacity === undefined || !Number.isFinite(capacity)) return;
  updateProperties({
    capacity: Math.min(Math.max(Math.trunc(capacity), 1), 200),
  });
};

const onUpdateFacilities = (facilities: Set<PrologSlug<"facility">>) =>
  updateProperties({ facilities });

const label = computed(() => slugToLabel(props.slug).label);
const slugToStyle = useSlugStyle();
const cardStyle = computed(() => slugToStyle(props.slug, "room"));
</script>
