// src/components/AttendanceGlance.tsx — Who is here and who isn't, at a glance (top of the Checked-In tab)
//
// Green: checked in (including a pickup in progress, since the child is still
// on site). Red: not checked in yet, by name, so the Lead can see who is
// missing; tapping a name opens that student's page and the family's numbers.
// Gray: already checked out. Everything follows the roster's grade filter,
// search and assigned grades, so the numbers match the list underneath.
import React from 'react';
import type { ProgramType, Student } from '../types';

interface AttendanceGlanceProps {
    /** The students in view, in roster order (grade, then first name). */
    students: readonly Student[];
    program: ProgramType;
    onOpen: (student: Student) => void;
}

/** Above this many names, the red list starts folded (e.g. before the session fills up). */
const OPEN_UP_TO = 24;

const TONES = {
    present: { fg: '#047857', bg: 'var(--color-success-bg)', dot: '#10b981' },
    absent: { fg: '#b91c1c', bg: 'var(--color-danger-bg)', dot: '#ef4444' },
    out: { fg: 'var(--text-secondary)', bg: 'var(--bg-hover)', dot: '#9ca3af' },
} as const;

const Count = ({ tone, n, label }: { tone: keyof typeof TONES; n: number; label: string }) => (
    <div style={{ flex: '1 1 90px', display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '12px', backgroundColor: TONES[tone].bg, color: TONES[tone].fg }}>
        <span aria-hidden="true" style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: TONES[tone].dot, flexShrink: 0 }} />
        <span style={{ fontSize: '22px', fontWeight: 800, lineHeight: 1 }}>{n}</span>
        <span style={{ fontSize: '13px', fontWeight: 700 }}>{label}</span>
    </div>
);

const AttendanceGlance = ({ students, program, onOpen }: AttendanceGlanceProps) => {
    const statusOf = (s: Student) => (program === 'sunrise' ? s.sunriseStatus : s.sunsetStatus);
    const present = students.filter(s => statusOf(s) === 'present' || statusOf(s) === 'pending_parent').length;
    const checkedOut = students.filter(s => statusOf(s) === 'checked_out').length;
    const absent = students.filter(s => statusOf(s) === 'absent');

    return (
        <section aria-label="Attendance at a glance" style={{ backgroundColor: 'var(--bg-card)', padding: '14px', borderRadius: '16px', marginBottom: '12px', boxShadow: 'var(--shadow-sm)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <Count tone="present" n={present} label="Present" />
                <Count tone="absent" n={absent.length} label="Absent" />
                {checkedOut > 0 && <Count tone="out" n={checkedOut} label="Checked out" />}
            </div>

            {absent.length === 0 ? (
                students.length > 0 && (
                    <div style={{ marginTop: '10px', fontSize: '13px', fontWeight: 700, color: TONES.present.fg }}>Everyone has checked in.</div>
                )
            ) : (
                // Re-keyed when crossing the threshold, so it opens on its own once the list gets short.
                <details key={absent.length <= OPEN_UP_TO ? 'short' : 'long'} open={absent.length <= OPEN_UP_TO} style={{ marginTop: '12px' }}>
                    <summary style={{ cursor: 'pointer', fontSize: '13px', fontWeight: 800, color: TONES.absent.fg }}>
                        Not checked in yet ({absent.length})
                    </summary>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                        {absent.map(s => (
                            <button
                                key={s.id}
                                type="button"
                                onClick={() => onOpen(s)}
                                aria-label={`${s.firstName} ${s.lastName}, grade ${s.grade}, not checked in${s.isCheckInBlocked ? ', check-in blocked' : ''}. Open their page`}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', padding: '6px 10px', borderRadius: '999px', border: 'none', backgroundColor: TONES.absent.bg, color: '#991b1b', fontSize: '13px', fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', opacity: s.isCheckInBlocked ? 0.6 : 1 }}
                            >
                                {s.firstName} {s.lastName}
                                <span style={{ fontSize: '11px', fontWeight: 800, opacity: 0.75 }}>{s.grade}{s.isCheckInBlocked ? ' · blocked' : ''}</span>
                            </button>
                        ))}
                    </div>
                </details>
            )}
        </section>
    );
};

export default AttendanceGlance;
