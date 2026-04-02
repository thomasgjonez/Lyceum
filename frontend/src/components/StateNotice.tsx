interface StateNoticeProps {
  title: string;
  description: string;
  tone?: "default" | "error";
}

export function StateNotice({
  title,
  description,
  tone = "default"
}: StateNoticeProps): JSX.Element {
  return (
    <section className={`state-notice state-notice-${tone}`}>
      <h3>{title}</h3>
      <p className="muted">{description}</p>
    </section>
  );
}
