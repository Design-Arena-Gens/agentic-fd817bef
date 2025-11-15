import './globals.css';

export const metadata = {
  title: '15-Min Full-Body Dumbbell Routine',
  description: 'Simple, boring, effective 15-minute full-body workout with 5kg dumbbells.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
