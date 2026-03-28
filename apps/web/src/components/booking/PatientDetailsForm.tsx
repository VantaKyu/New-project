'use client';

import { ChangeEvent } from 'react';
import { Card } from '@/components/ui/Card';
import { FieldMessage } from '@/components/ui/FieldMessage';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { BookingFormErrors, BookingPatientDetails } from '@/lib/types';

type PatientDetailsFormProps = {
  values: BookingPatientDetails;
  errors: BookingFormErrors;
  onChange: (field: keyof BookingPatientDetails, value: string) => void;
};

type FieldProps = {
  id: keyof BookingPatientDetails;
  label: string;
  type?: string;
  placeholder?: string;
  value: string;
  error?: string;
  onChange: (event: ChangeEvent<HTMLInputElement>) => void;
};

function InputField({ id, label, type = 'text', placeholder, value, error, onChange }: FieldProps) {
  return (
    <label className="space-y-2">
      <span className="block text-sm font-semibold text-text">{label}</span>
      <Input
        id={id}
        name={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={onChange}
        hasError={Boolean(error)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      <FieldMessage id={error ? `${id}-error` : undefined} tone={error ? 'error' : 'default'}>
        {error ?? ' '}
      </FieldMessage>
    </label>
  );
}

export function PatientDetailsForm({ values, errors, onChange }: PatientDetailsFormProps) {
  return (
    <Card className="space-y-5">
      <div>
        <h3 className="text-lg font-semibold text-text">Enter patient details</h3>
        <p className="mt-1 text-sm text-muted">
          These details help the clinic confirm the appointment and contact you if anything changes.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <InputField
          id="firstName"
          label="First name"
          placeholder="Enter first name"
          value={values.firstName}
          error={errors.firstName}
          onChange={(event) => onChange('firstName', event.target.value)}
        />
        <InputField
          id="lastName"
          label="Last name"
          placeholder="Enter last name"
          value={values.lastName}
          error={errors.lastName}
          onChange={(event) => onChange('lastName', event.target.value)}
        />
        <InputField
          id="mobileNumber"
          label="Mobile number"
          type="tel"
          placeholder="e.g. +65 8123 4567"
          value={values.mobileNumber}
          error={errors.mobileNumber}
          onChange={(event) => onChange('mobileNumber', event.target.value)}
        />
        <InputField
          id="email"
          label="Email"
          type="email"
          placeholder="name@example.com"
          value={values.email}
          error={errors.email}
          onChange={(event) => onChange('email', event.target.value)}
        />
        <InputField
          id="dateOfBirth"
          label="Date of birth"
          type="date"
          value={values.dateOfBirth}
          error={errors.dateOfBirth}
          onChange={(event) => onChange('dateOfBirth', event.target.value)}
        />
        <InputField
          id="reasonForVisit"
          label="Reason for visit"
          placeholder="Fever, cough, follow-up, vaccination"
          value={values.reasonForVisit}
          error={errors.reasonForVisit}
          onChange={(event) => onChange('reasonForVisit', event.target.value)}
        />
      </div>
      <label className="space-y-2">
        <span className="block text-sm font-semibold text-text">Notes (optional)</span>
        <Textarea
          id="notes"
          name="notes"
          value={values.notes}
          onChange={(event) => onChange('notes', event.target.value)}
          placeholder="Add any short note that may help the clinic prepare."
        />
        <FieldMessage>Optional. Keep personal details brief until the clinic confirms your visit.</FieldMessage>
      </label>
    </Card>
  );
}
