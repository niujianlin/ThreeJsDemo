<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="show" class="modal-backdrop" @click="handleClose">
        <div class="modal" @click.stop>
          <h3>{{ title }}</h3>
          <div class="modal-content">
            <slot>
              <p>{{ content }}</p>
            </slot>
          </div>
          <div class="modal-footer">
            <button class="btn" @click="handleClose">关闭</button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
interface Props {
  show: boolean
  title?: string
  content?: string
}

interface Emits {
  (e: 'close'): void
}

withDefaults(defineProps<Props>(), {
  title: '模型详情',
  content: ''
})

const emit = defineEmits<Emits>()

const handleClose = () => {
  emit('close')
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(2px);
}

.modal {
  width: 400px;
  max-width: 90vw;
  max-height: 80vh;
  background: #1f1f1f;
  color: #fff;
  border-radius: 8px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  padding: 20px 24px;
  border: 1px solid rgba(0, 170, 255, 0.3);
  overflow: auto;
}

.modal h3 {
  margin: 0 0 12px 0;
  font-size: 20px;
  color: #00aaff;
}

.modal-content {
  margin-bottom: 16px;
}

.modal-content p {
  margin: 0;
  line-height: 1.6;
  white-space: pre-line;
  color: #e0e0e0;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.btn {
  appearance: none;
  border: none;
  background: #00aaff;
  color: #fff;
  border-radius: 6px;
  padding: 10px 20px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background 0.2s;
}

.btn:hover {
  background: #0095e0;
}

.btn:active {
  background: #0080c0;
}

/* 过渡动画 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.3s ease;
}

.modal-enter-active .modal,
.modal-leave-active .modal {
  transition: transform 0.3s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal,
.modal-leave-to .modal {
  transform: scale(0.9);
}
</style>
