interface TutorCardProps {
  title: string;
  description: string;
}

export function TutorCard({ title, description }: TutorCardProps): JSX.Element {
  return (
    <article className="card">
      <p className="eyebrow">Specialist</p>
      <h3>{title}</h3>
      <p className="muted">{description}</p>
    </article>
  );
}

