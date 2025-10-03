import toast from 'react-hot-toast'

export const use_toast = () => {
  const show_toast = (message, options = {}) => {
    return toast(message, options)
  }

  const show_success = (message, options = {}) => {
    return toast.success(message, {
      duration: 3000,
      ...options
    })
  }

  const show_error = (message, options = {}) => {
    return toast.error(message, {
      duration: 5000,
      ...options
    })
  }

  const show_loading = (message, options = {}) => {
    return toast.loading(message, {
      ...options
    })
  }

  const show_promise = (promise, messages, options = {}) => {
    return toast.promise(promise, messages, {
      duration: 3000,
      ...options
    })
  }

  const dismiss_toast = (toast_id) => {
    return toast.dismiss(toast_id)
  }

  const dismiss_all = () => {
    return toast.dismiss()
  }

  return {
    show_toast,
    show_success,
    show_error,
    show_loading,
    show_promise,
    dismiss_toast,
    dismiss_all
  }
}
