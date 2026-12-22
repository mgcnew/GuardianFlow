import { useState } from 'react';

/**
 * Executa `onChange` na primeira renderização e sempre que algum valor de `values` mudar.
 *
 * Serve para ajustar o estado do próprio componente quando uma prop muda (ex.: limpar o
 * formulário ao abrir um modal) sem `useEffect`, evitando pintar a tela com o estado antigo.
 * `onChange` roda durante a renderização: deve apenas chamar setters de estado deste componente.
 * Os `values` precisam ter identidade estável entre renderizações.
 * https://react.dev/learn/you-might-not-need-an-effect#adjusting-some-state-when-a-prop-changes
 */
export function useOnChange(values: readonly unknown[], onChange: () => void) {
    const [previous, setPrevious] = useState<readonly unknown[] | null>(null);

    if (previous === null || values.some((value, i) => !Object.is(value, previous[i]))) {
        setPrevious(values);
        onChange();
    }
}
