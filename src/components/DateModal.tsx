"use client";

import React, { useState, useEffect } from "react";
import { X, ChevronLeft, ChevronRight, Truck, AlertCircle, Clock } from "lucide-react";
import styles from "./DateModal.module.css";
import {
  resolveDeliverySchedule,
  getNowIST,
  formatDateString,
  parseDateString,
  SUNDAY_REASON_MESSAGE,
  SUNDAY_CLOSED_MESSAGE,
} from "@/lib/delivery/schedule";

interface DateModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDate: string;
  onConfirm: (date: string) => void;
}

export default function DateModal({
  isOpen,
  onClose,
  selectedDate,
  onConfirm,
}: DateModalProps) {
  const ist = getNowIST();

  // Use selected date or current IST date for viewing month
  const initialDate = selectedDate ? parseDateString(selectedDate) : parseDateString(ist.dateString);

  const [currentMonth, setCurrentMonth] = useState(
    new Date(initialDate.getFullYear(), initialDate.getMonth(), 1)
  );
  const [selected, setSelected] = useState<Date | null>(selectedDate ? initialDate : null);
  const [reasonNotice, setReasonNotice] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      if (selectedDate) {
        const schedule = resolveDeliverySchedule(selectedDate);
        setSelected(parseDateString(schedule.effectiveDate));
        if (schedule.wasAutoAdjusted) {
          setReasonNotice(schedule.reason || SUNDAY_REASON_MESSAGE);
        } else {
          setReasonNotice(null);
        }
      } else {
        setSelected(null);
        setReasonNotice(ist.isPast9Am ? SUNDAY_CLOSED_MESSAGE : null);
      }
    }
  }, [isOpen, selectedDate, ist.isPast9Am]);

  if (!isOpen) return null;

  const today = parseDateString(ist.dateString);
  today.setHours(0, 0, 0, 0);

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  
  const daysOfWeek = ["S", "M", "T", "W", "Th", "F", "S"];

  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const handlePrevMonth = () => {
    setCurrentMonth(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentMonth(new Date(year, month + 1, 1));
  };

  const handleDateClick = (day: number) => {
    const clickedDate = new Date(year, month, day);
    const clickedDateStr = formatDateString(clickedDate);
    const schedule = resolveDeliverySchedule(clickedDateStr);

    if (schedule.wasAutoAdjusted) {
      // It was today's Sunday after 9 AM IST -> auto-shift to Monday and show reason
      setReasonNotice(schedule.reason || SUNDAY_REASON_MESSAGE);
      const adjustedDate = parseDateString(schedule.effectiveDate);
      setSelected(adjustedDate);
      onConfirm(schedule.effectiveDate);
    } else {
      setReasonNotice(null);
      setSelected(clickedDate);
      onConfirm(schedule.effectiveDate);
    }
  };

  const renderCells = () => {
    const cells = [];
    
    // Empty cells before first day
    for (let i = 0; i < firstDayOfMonth; i++) {
      cells.push(<div key={`empty-${i}`} className={styles.emptyCell}></div>);
    }
    
    // Days of month
    for (let d = 1; d <= daysInMonth; d++) {
      const date = new Date(year, month, d);
      const isPast = date < today;
      const dateStr = formatDateString(date);
      const isTodaySundayPast9 =
        date.getDay() === 0 &&
        dateStr === ist.dateString &&
        ist.isPast9Am;

      const isSelected = selected && 
                         selected.getDate() === d && 
                         selected.getMonth() === month && 
                         selected.getFullYear() === year;

      cells.push(
        <button
          key={d}
          type="button"
          onClick={() => handleDateClick(d)}
          disabled={isPast || isTodaySundayPast9}
          title={
            isTodaySundayPast9
              ? "The Sunday order window has closed (orders accepted until 9:00 AM IST)."
              : undefined
          }
          className={`${styles.dayCell} ${
            isPast || isTodaySundayPast9 ? styles.disabledDay : ""
          } ${isSelected ? styles.selectedDay : ""}`}
        >
          {d < 10 ? `0${d}` : d}
        </button>
      );
    }
    return cells;
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        {/* Header */}
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>Choose Date</h2>
          <button type="button" onClick={onClose} className={styles.closeBtn}>
            <X size={18} />
          </button>
        </div>

        {/* Reason banner when Sunday order window has closed */}
        {reasonNotice && (
          <div className={styles.sundayAlertNotice}>
            <AlertCircle size={18} className={styles.sundayAlertIcon} />
            <div>
              <strong>Sunday Order Window Closed:</strong> {reasonNotice}
            </div>
          </div>
        )}

        {/* Calendar Card */}
        <div className={styles.calendarCard}>
          <div className={styles.calendarHeader}>
            <button type="button" onClick={handlePrevMonth} className={styles.monthNavBtn}>
              <ChevronLeft size={20} />
            </button>
            <div className={styles.monthLabel}>
              {monthNames[month]} {year}
            </div>
            <button type="button" onClick={handleNextMonth} className={styles.monthNavBtn}>
              <ChevronRight size={20} />
            </button>
          </div>

          <div className={styles.daysOfWeekRow}>
            {daysOfWeek.map((day, idx) => (
              <div key={idx} className={styles.dayOfWeekHeader}>{day}</div>
            ))}
          </div>

          <div className={styles.calendarGrid}>
            {renderCells()}
          </div>
          
          <div className={styles.bottomBanner}>
            <Clock size={18} className={styles.bannerIcon} />
            <span>
              Sunday deliveries: <strong>8:00 AM – 9:00 AM only</strong> (orders accepted until 9:00 AM IST). Mon–Sat: 9:00 AM – 6:30 PM.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

