<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import { openUrl } from '@tauri-apps/plugin-opener';

import Meta from '@/types/Meta';

const { t } = useI18n();

/** Application display name. */
const APP_NAME = import.meta.env.VITE_APP_NAME || 'Drop Compress Image';
/** Project website URL. */
const PROJECT_SITE = import.meta.env.VITE_PROJECT_URL || 'https://logue.dev/DropWebP/';
/** Whether the app runs on macOS (dialog button order follows the platform convention). */
const isMac = navigator.userAgent.includes('Mac');
</script>

<template>
  <!-- eslint-disable @intlify/vue-i18n/no-raw-text -->
  <v-dialog width="auto">
    <template #activator="{ props: dialogProps }">
      <v-tooltip :text="t('about_title')" location="bottom">
        <template #activator="{ props: tooltipProps }">
          <v-btn
            v-bind="{ ...dialogProps, ...tooltipProps }"
            icon="mdi-information-outline"
            variant="plain"
          />
        </template>
      </v-tooltip>
    </template>
    <template #default="{ isActive }">
      <v-card :title="t('about_title')" width="360">
        <v-card-text class="text-center">
          <h2>{{ APP_NAME }}</h2>
          <p>
            Version
            <var>{{ Meta.version }}</var>
            <br />
            <small>
              (Build:
              <var>{{ Meta.date }}</var>
              )
            </small>
          </p>
          <p>
            <a :href="PROJECT_SITE" target="_blank" @click.prevent="openUrl(PROJECT_SITE)">
              {{ PROJECT_SITE }}
            </a>
          </p>
        </v-card-text>
        <v-card-actions>
          <v-btn v-if="isMac" color="primary" text="OK" @click="isActive.value = false" />
          <v-spacer />
          <v-btn
            v-if="!isMac"
            class="ms-auto"
            color="primary"
            text="OK"
            @click="isActive.value = false"
          />
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>

<i18n lang="yaml">
en:
  about_title: About this application
fr:
  about_title: À propos de cette application
ja:
  about_title: このアプリケーションについて
ko:
  about_title: 이 애플리케이션에 대하여
zhHant:
  about_title: 關於這個應用程式
zhHans:
  about_title: 关于这个应用程序
</i18n>
