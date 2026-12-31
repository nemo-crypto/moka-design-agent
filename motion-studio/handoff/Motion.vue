<script setup lang="ts">
import {ref,onMounted,onBeforeUnmount,watch} from 'vue'
import {play} from './motion'
import './motion.css'
const props=defineProps<{label:string,eventId:string}>()
const canvas=ref<HTMLCanvasElement>()
let stop: (()=>void)|undefined
function start(){
  stop?.()
  if(canvas.value) stop=play(canvas.value,{})
}
onMounted(start)
watch(()=>props.eventId,start)
onBeforeUnmount(()=>stop?.())
</script>
<template><canvas class="moka-motion" role="img" :aria-label="label" ref="canvas"/></template>
