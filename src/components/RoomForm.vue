<template>
  <div id="room-form" class="space-y-4">
    <h3 class="text-lg font-semibold tracking-tight text-foreground">Rooms</h3>

    <NameInput
      id="room-name-input"
      v-model="rawName"
      v-model:valid="isValidName"
      placeholder="Room name"
      @enter-pressed="commit"
      @button-pressed="commit"
    />

    <div v-if="rooms.size > 0" class="space-y-2 pt-2">
      <h4 class="text-sm font-medium text-muted-foreground">
        Registered Rooms
      </h4>
      <div class="space-y-3 max-w-sm">
        <RoomCard
          v-for="[slug, properties] in rooms"
          :key="slug"
          :slug="slug"
          :properties="properties"
          :available-facilities="facilities"
          @remove="$emit('removeRoom', slug)"
          @update-properties="
            (updatedProperties) =>
              $emit('updateRoom', { slug, properties: updatedProperties })
          "
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from "vue";
import NameInput from "./NameInput.vue";
import RoomCard from "./RoomCard.vue";
import type { HumanLabel, PrologSlug } from "../types/slugLabel";
import { labelToSlug } from "../functions/slugify";
import type { RoomProperties } from "../types/form";

type RoomSlug = PrologSlug<"room">;

defineProps<{
  facilities: Set<PrologSlug<"facility">>;
  rooms: Map<RoomSlug, RoomProperties>;
}>();

const rawName = ref<string>("");
const isValidName = ref<boolean>(false);

const emit = defineEmits<{
  (
    e: "updateRoom",
    payload: { slug: RoomSlug; properties: RoomProperties },
  ): void;
  (e: "removeRoom", slug: RoomSlug): void;
}>();

const commit = () => {
  if (!isValidName.value) return;
  try {
    emit("updateRoom", {
      slug: labelToSlug(rawName.value as HumanLabel, "room"),
      properties: {
        capacity: 30,
        facilities: new Set(),
      },
    });
    rawName.value = "";
  } catch (err) {
    console.error(err);
  }
};
</script>
