import { ButtonLink } from '../../components/atoms';
import { EmptyState } from '../../components/molecules';

/** Rota inexistente. */
export function NotFoundPage() {
  return (
    <>
      <title>Página não encontrada · SpaceX Launches</title>
      <EmptyState
        headingLevel={1}
        title="Página não encontrada"
        description="O endereço pode estar errado ou a página não existe mais."
        action={<ButtonLink to="/">Ver próximos lançamentos</ButtonLink>}
      />
    </>
  );
}
