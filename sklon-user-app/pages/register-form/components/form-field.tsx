import * as React from 'react'

import { Input } from '@/shared/ui/input/input'
import { Label } from '@/shared/ui/label/label'

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  type?: string
  value: string
  placeholder?: string
  onChange: (value: string) => void
}

/**
 * Компонент поля формы
 * @param props - Свойства поля формы
 * @returns JSX элемент поля формы
 */
export function FormField({
  id,
  label,
  onChange,
  placeholder,
  required = false,
  type = 'text',
  value,
}: FormFieldProps) {
  return (
    <div className="space-y-2">
      <Label className="text-gray-700 dark:text-gray-300" htmlFor={id}>
        {label}
        {' '}
        {required
          ? (
              <span className="text-[hsl(var(--button-delete))]">*</span>
            )
          : null}
      </Label>
      <Input
        className="w-full"
        id={id}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        required={required}
        type={type}
        value={value}
      />
    </div>
  )
}
