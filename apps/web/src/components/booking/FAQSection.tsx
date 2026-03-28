import { Card } from '@/components/ui/Card';

const faqItems = [
  {
    question: 'Do I need an account?',
    answer: 'No. You can complete this booking flow without creating an account or logging in.',
  },
  {
    question: 'Can I book for a family member?',
    answer: 'Yes. Enter the patient details for the person who will attend the appointment.',
  },
  {
    question: 'What if my preferred time is unavailable?',
    answer: 'Choose another visible slot or contact the clinic for help with alternative timings.',
  },
  {
    question: 'How will I know my booking was received?',
    answer: 'The confirmation screen appears immediately after submission, and the clinic can follow up by phone or email.',
  },
];

export function FAQSection() {
  return (
    <Card className="space-y-4">
      <div>
        <h3 className="text-lg font-semibold text-text">Common questions</h3>
        <p className="mt-1 text-sm text-muted">Quick answers to help patients book with confidence.</p>
      </div>
      <div className="space-y-3">
        {faqItems.map((item) => (
          <div key={item.question} className="rounded-2xl bg-slate-50 p-4">
            <p className="font-semibold text-text">{item.question}</p>
            <p className="mt-2 text-sm leading-6 text-muted">{item.answer}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
