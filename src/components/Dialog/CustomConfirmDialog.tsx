'use client'

// React Imports
import { Fragment, useState } from 'react'

// MUI Imports
import Dialog from '@mui/material/Dialog'
import DialogContent from '@mui/material/DialogContent'
import DialogActions from '@mui/material/DialogActions'
import Typography from '@mui/material/Typography'
import Button from '@mui/material/Button'

// Third-party Imports
import classnames from 'classnames'

type ConfirmationType = 'delete-account' | 'unsubscribe' | 'suspend-account' | 'delete-order' | 'delete-customer'

type CustomConfirmDialogProps = {
  open: boolean
  onClose: () => void
  onConfirm: () => void | Promise<void> // 👈 รับ Function API
  title: string
  message: string | React.ReactNode
  confirmText?: string
  cancelText?: string
  iconClass?: string
  iconColor?: string
}

const ConfirmationDialog = (props: CustomConfirmDialogProps) => {

  const {
    open,
    onClose,
    onConfirm,
    title,
    message,
    confirmText = 'Yes, I understand',
    cancelText = 'Cancel',
    iconClass = 'bx-error-circle',
    iconColor = 'error' // เปลี่ยน Default เป็น 'error'
  } = props

  const handleConfirmAndClose = () => {
    onConfirm()
    onClose()
  }

  return (
    <Dialog fullWidth maxWidth='xs' open={open} onClose={onClose} closeAfterTransition={false}>
      <DialogContent className='flex items-center flex-col text-center sm:pbs-16 sm:pbe-6 sm:pli-16'>
        {/* 4. [แก้ไข] Icon และ Title ให้อ่านจาก Props */}
        <i className={classnames('text-[88px] mbe-6', iconClass, `text-${iconColor}`)} />

        <Typography variant='h4' className='mbe-2'>{title}</Typography>

        <Typography color='text.primary'>{message}</Typography>

      </DialogContent>

      <DialogActions className='max-sm:flex-col max-sm:gap-4 justify-center pbs-0 sm:pbe-16 sm:pli-16'>
        {/* 5. [แก้ไข] ปุ่ม Confirm */}
        <Button
          variant='contained'
          onClick={handleConfirmAndClose} // 👈 🎯 แก้ตรงนี้
          className='max-sm:is-full'
          color={iconColor === 'warning' ? 'warning' : 'error'}
        >
          {confirmText}
        </Button>

        {/* 6. [แก้ไข] ปุ่ม Cancel */}
        <Button
          variant='tonal'
          color='secondary'
          onClick={onClose}
          className='max-sm:mis-0 max-sm:is-full'
        >
          {cancelText}
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default ConfirmationDialog
