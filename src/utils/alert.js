import Swal from 'sweetalert2'

export const successAlert = (message) => {
  Swal.fire({
    icon: 'success',
    title: 'Éxito',
    text: message,
    timer: 1600,
    showConfirmButton: false,
  })
}

export const errorAlert = (message) => {
  Swal.fire({
    icon: 'error',
    title: 'Error',
    text: message,
  })
}

export const confirmAlert = (title, text) => {
  return Swal.fire({
    title: title,
    text: text,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Sí, confirmar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#E8AD51',
    cancelButtonColor: '#C0C0C0',
  })
}

export const preventAlert = (message) => {
  Swal.fire({
    icon: 'info',
    title: 'Atención',
    text: message,
    confirmButtonText: 'Aceptar',
    confirmButtonColor: '#4CC2FF',
  })
}
