<script lang="ts" setup>
import { generateInternalId, getBreadcrumbs } from '@/app/common/agenda/helper'
import { dateFromEvent, formatDate } from '@/app/common/date'
import { useAgendaStore } from '@/app/store/agenda'
import Breadcrumbs from '@/components/Breadcrumbs.vue'
import ButtonBase from '@/components/ButtonBase.vue'
import Flex from '@/components/Flex.vue'
import Input from '@/components/forms/Input.vue'
import Icon from '@/components/Icon.vue'
import CalendarIcon from '@/components/icons/CalendarIcon.vue'
import RepeatIcon from '@/components/icons/RepeatIcon.vue'
import SearchIcon from '@/components/icons/SearchIcon.vue'
import List from '@/components/List.vue'
import ListItem from '@/components/ListItem.vue'
import PageContent from '@/components/PageContent.vue'
import PageHeader from '@/components/PageHeader.vue'
import PageTitle from '@/components/PageTitle.vue'
import Text from '@/components/Text.vue'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

const searchText = defineModel<string>({ default: '' })

const agendaStore = useAgendaStore()
const router = useRouter()

const items = computed(() => {
  if (searchText.value === '') {
    return []
  }
  return agendaStore
    .getSearchAgenda({
      eventFilter: (event) =>
        event.breadcrumbs.join(' ').toLowerCase().includes(searchText.value.toLowerCase()),
    })
    .days.flatMap((day) => day.events.map((event) => ({ ...event, date: day.date })))
})
</script>

<template>
  <PageHeader>
    <PageTitle>Search</PageTitle>
  </PageHeader>
  <PageContent>
    <Input :icon="SearchIcon" v-model="searchText" variant="large" :round="false" autofocus />
    <List>
      <ListItem v-for="event in items" :key="generateInternalId(event, event.date)">
        <ButtonBase @click="router.push('/calendar/day/' + event.date)">
          <Flex col gap="4">
            <Breadcrumbs :breadcrumbs="getBreadcrumbs(event)" :show-intermediate="false" />
            <Flex gap="4" align-center>
              <Icon :icon="CalendarIcon" size="tiny" color="primary" />
              <Text>{{ formatDate(dateFromEvent(event.date)) }} {{ event.time }}</Text>
              <Icon :icon="RepeatIcon" size="tiny" color="secondary" v-if="event.repeat" />
            </Flex>
          </Flex>
        </ButtonBase>
      </ListItem>
    </List>
  </PageContent>
</template>
