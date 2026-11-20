'use client';

import { Search } from 'lucide-react';
import * as React from 'react';

import { Checkbox, Input, Label } from '@/shared/ui';
import { cn } from '@/shared/lib/utils';

interface Instructor {
  id: string;
  name: string;
}

interface InstructorSelectProps {
  instructors: Instructor[];
  selectedInstructorIds: string[];
  onSelectionChange: (instructorIds: string[]) => void;
  className?: string;
}

export function InstructorSelect({
  instructors,
  selectedInstructorIds,
  onSelectionChange,
  className,
}: InstructorSelectProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');

  // Фильтруем инструкторов по поисковому запросу
  const filteredInstructors = React.useMemo(() => {
    if (!searchQuery.trim()) {
      return instructors;
    }
    const query = searchQuery.toLowerCase();
    return instructors.filter((instructor) => instructor.name.toLowerCase().includes(query));
  }, [instructors, searchQuery]);

  // Проверка, все ли инструкторы выбраны
  const allSelected = React.useMemo(() => {
    return filteredInstructors.length > 0 && filteredInstructors.every((inst) => selectedInstructorIds.includes(inst.id));
  }, [filteredInstructors, selectedInstructorIds]);

  // Обработчик выбора/снятия всех инструкторов
  const handleSelectAll = React.useCallback((checked: boolean) => {
    if (checked) {
      // Добавляем всех отфильтрованных инструкторов
      const filteredIds = filteredInstructors.map((inst) => inst.id);
      const newSelection = [...new Set([...selectedInstructorIds, ...filteredIds])];
      onSelectionChange(newSelection);
    } else {
      // Убираем всех отфильтрованных инструкторов
      const filteredIds = filteredInstructors.map((inst) => inst.id);
      const newSelection = selectedInstructorIds.filter((id) => !filteredIds.includes(id));
      onSelectionChange(newSelection);
    }
  }, [filteredInstructors, selectedInstructorIds, onSelectionChange]);

  // Обработчик выбора/снятия отдельного инструктора
  const handleToggleInstructor = React.useCallback((instructorId: string, checked: boolean) => {
    if (checked) {
      onSelectionChange([...selectedInstructorIds, instructorId]);
    } else {
      onSelectionChange(selectedInstructorIds.filter((id) => id !== instructorId));
    }
  }, [selectedInstructorIds, onSelectionChange]);

  // Форматирование текста для триггера
  const triggerText = React.useMemo(() => {
    const count = selectedInstructorIds.length;
    if (count === 0) {
      return 'Выбрано 0 человек';
    }
    const lastDigit = count % 10;
    const lastTwoDigits = count % 100;
    
    let word = 'человек';
    if (lastTwoDigits >= 11 && lastTwoDigits <= 14) {
      word = 'человек';
    } else if (lastDigit === 1) {
      word = 'человек';
    } else if (lastDigit >= 2 && lastDigit <= 4) {
      word = 'человека';
    }
    
    return `Выбрано ${count} ${word}`;
  }, [selectedInstructorIds.length]);

  // Закрытие при клике вне компонента
  React.useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      if (!target.closest('[data-instructor-select]')) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  return (
    <div className={cn('relative', className)} data-instructor-select>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-[140px] h-[32px] shadow-sm text-[14px] flex items-center justify-between px-3 rounded-[9px] bg-white border border-muted cursor-pointer hover:opacity-80 transition-opacity"
      >
        <span className="text-[14px] font-light truncate">{triggerText}</span>
        <svg
          className={cn('size-4 transition-transform', isOpen && 'rotate-180')}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-1 w-[280px] bg-white rounded-[9px] border border-muted shadow-md z-50">
          {/* Поиск */}
          <div className="p-2 border-b border-secondary">
            <div className="relative">
              <Input
                type="text"
                placeholder="Поиск инструктора"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-8 h-8 text-[14px]"
              />
              <Search className="absolute right-2 top-1/2 -translate-y-1/2 size-4 text-secondary-gray-light" />
            </div>
          </div>

          {/* Выбрать всех */}
          <div className="p-2 border-b border-secondary">
            <div className="flex items-center gap-2">
              <Checkbox
                checked={allSelected}
                onCheckedChange={handleSelectAll}
                id="select-all-instructors"
              />
              <Label
                htmlFor="select-all-instructors"
                className="text-[14px] font-light cursor-pointer"
              >
                Выбрать всех
              </Label>
            </div>
          </div>

          {/* Список инструкторов */}
          <div className="max-h-[200px] overflow-y-auto">
            {filteredInstructors.length === 0 ? (
              <div className="p-4 text-center text-[14px] text-secondary-gray-light">
                Инструкторы не найдены
              </div>
            ) : (
              filteredInstructors.map((instructor) => (
                <div
                  key={instructor.id}
                  className="p-2 hover:bg-link/20 cursor-pointer flex items-center gap-2"
                >
                  <Checkbox
                    checked={selectedInstructorIds.includes(instructor.id)}
                    onCheckedChange={(checked) =>
                      handleToggleInstructor(instructor.id, checked === true)
                    }
                    id={`instructor-${instructor.id}`}
                  />
                  <Label
                    htmlFor={`instructor-${instructor.id}`}
                    className="text-[14px] font-light cursor-pointer flex-1"
                  >
                    {instructor.name}
                  </Label>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
