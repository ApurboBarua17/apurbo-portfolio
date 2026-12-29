import { Title } from './Title';

interface Props {
  title: string;
  lead: string;
  /** For titles that need a smaller size. */
  long?: boolean;
  centered?: boolean;
  children?: React.ReactNode;
}

/** The top of a page: its title in front of the part of the city that belongs to it. */
export function PageHead({ title, lead, long, centered, children }: Props) {
  return (
    <section className={`head ${centered ? 'text-center' : 'side'}`} data-shot>
      <div className="wrap">
        <div className={centered ? 'hush mx-auto w-fit' : ''}>
          <Title className={long ? 'title-long' : ''}>{title}</Title>
          <p className={`lead mt-5 max-w-lg [text-wrap:balance] ${centered ? 'mx-auto' : ''}`}>{lead}</p>
          {children}
        </div>
      </div>
    </section>
  );
}
