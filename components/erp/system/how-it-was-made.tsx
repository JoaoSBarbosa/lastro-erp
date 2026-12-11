'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Check, Copy, Filter, KeyRound, LayoutPanelLeft, MousePointer2, Sparkles } from 'lucide-react'
import { PageHeader } from '@/components/erp/page-header'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'

const prompts = [
  {
    id: 'geral',
    title: 'Prompt mestre',
    description: 'Use antes de uma implementação completa ou para criar uma nova tela no mesmo padrão.',
    icon: Sparkles,
    text: `Atue como engenheiro de frontend nesta aplicação.

Antes de alterar o código, leia o projeto e siga fielmente os padrões já existentes: Next.js App Router, React, TypeScript, Tailwind CSS, componentes de components/ui, Motion para animações e Sonner para feedback.

Crie ou adapte a funcionalidade solicitada sem alterar o comportamento atual por outros meios. Preserve acessibilidade, responsividade, estados vazios, estados de carregamento, feedback de sucesso e tratamento de erros.

Padrão visual do sistema:
- Layout ERP limpo e compacto.
- Títulos acima dos campos e campos abaixo.
- Cards com borda, fundo \`bg-card\`, cantos suaves e hierarquia tipográfica clara.
- Ações primárias à direita ou no local visualmente consistente da tela.
- Espaçamento regular usando a escala do Tailwind.
- Usar os componentes já existentes antes de criar novos.
- Não introduzir outra biblioteca de UI ou CSS sem necessidade.

Ao finalizar, execute a menor validação possível, corrija erros reais e informe quais arquivos foram alterados.`,
  },
  {
    id: 'animacao',
    title: 'Animações e transições',
    description: 'Para navegação entre módulos, estados ativos e alterações de interface.',
    icon: MousePointer2,
    text: `Implemente animações no padrão atual da aplicação usando Motion/Framer Motion já instalado.

Requisitos:
- Use uma transição curta e consistente.
- Destaque ativo no menu lateral deve compartilhar o mesmo identificador visual entre itens por meio de \`layoutId\`.
- Ao clicar em módulos ou submódulos, a navegação deve parecer contínua.
- Elementos de abertura e fechamento devem usar fade + slide com uma duração aproximada de 180–220 ms.
- Accordions, menus e grupos devem animar altura e opacidade.
- Use curvas suaves como [0.2, 0, 0, 1].
- Respeite \`prefers-reduced-motion\`.
- Evite animações que atrasem a leitura ou que façam o usuário perder o contexto.
- Não use animação apenas como decoração.`,
  },
  {
    id: 'filtros',
    title: 'Filtros, resultados e barra lateral',
    description: 'Para listagens com filtros principais, filtros adicionais e chips removíveis.',
    icon: Filter,
    text: `Implemente o padrão de filtros de listagem usado neste ERP.

Estrutura:
- A barra principal mostra os filtros mais usados.
- Os filtros secundários ficam em um painel lateral (drawer) no desktop e em painel quase largura integral no mobile.
- Cada campo tem título acima e controle abaixo.
- Campos relacionados aparecem agrupados.
- O rodapé do painel fica fixo e contém: Limpar, Cancelar e Aplicar filtros.
- Os filtros aplicados aparecem abaixo da barra em chips discretos.
- Cada chip mostra nome e valor do filtro e possui um botão com ícone X para remover apenas aquele filtro.
- Existe também uma ação Limpar todos.
- A aplicação dos filtros é feita por estado controlado.
- Remover ou limpar filtros atualiza imediatamente a listagem.
- Mantém-se o contexto da tabela visível no desktop.
- Em telas pequenas, o painel ocupa a largura disponível e não ultrapassa a viewport.
- Todos os componentes devem ser acessíveis por teclado e usar labels/aria-labels apropriados.`,
  },
  {
    id: 'acessos',
    title: 'Gestão de acessos',
    description: 'Para telas administrativas de permissões por pessoa e módulo.',
    icon: KeyRound,
    text: `Implemente uma tela de gestão de acessos seguindo o padrão visual e funcional já existente.

Layout:
- Página administrativa com PageHeader, título, descrição e ações principais.
- Em telas largas, use duas colunas: lista de pessoas à esquerda e permissões à direita.
- Em telas menores, transforme a lista de pessoas em seleção horizontal ou em controle acessível.
- Agrupe permissões por módulo.
- Cada módulo possui checkbox geral para selecionar ou remover todos os submódulos.
- O checkbox do módulo deve indicar estado indeterminado quando apenas parte está selecionada.
- Cada submódulo possui um checkbox individual.
- Módulos desativados permanecem identificados e não podem ser acionados.
- Exiba quantidade de acessos por pessoa e por módulo.

Comportamento:
- Use uma cópia/draft das permissões enquanto a pessoa é editada.
- Só habilite Salvar e Descartar quando houver alteração.
- Avisar antes de trocar de pessoa com alterações não salvas.
- Salvar atualiza o estado persistido da aplicação.
- Exibir toast de sucesso com pessoa e quantidade de submódulos.
- No mobile, manter ações de salvar perto da área visível sem cobrir conteúdo.
- Usar navegação por teclado e labels associados aos checkboxes.`,
  },
]

function PromptCard({
  prompt,
}: {
  prompt: (typeof prompts)[number]
}) {
  const [copied, setCopied] = useState(false)
  const Icon = prompt.icon

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt.text)
      setCopied(true)
      toast.success('Prompt copiado')
      window.setTimeout(() => setCopied(false), 1600)
    } catch {
      toast.error('Não foi possível copiar', { description: 'Selecione o texto e use Ctrl+C.' })
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1">
              <CardTitle>{prompt.title}</CardTitle>
              <CardDescription>{prompt.description}</CardDescription>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={copyPrompt}>
            {copied ? <Check /> : <Copy />}
            {copied ? 'Copiado' : 'Copiar'}
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Textarea readOnly value={prompt.text} className="min-h-72 resize-y bg-muted/30 font-mono text-xs leading-relaxed" aria-label={`Prompt: ${prompt.title}`} />
      </CardContent>
    </Card>
  )
}

export function HowItWasMade() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6">
      <PageHeader
        eyebrow="Sistema"
        title="Como foi feito"
        description="Resumo das decisões de interface, comportamentos implementados e prompts prontos para reproduzir o padrão em outras telas."
      />

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          { icon: MousePointer2, title: 'Animação', text: 'Motion com elementos ativos compartilhados e transições curtas.' },
          { icon: Filter, title: 'Filtros', text: 'Estado controlado, chips removíveis e painel lateral responsivo.' },
          { icon: LayoutPanelLeft, title: 'Campos', text: 'Título acima do controle, grupos claros e ações no rodapé.' },
          { icon: KeyRound, title: 'Acessos', text: 'Seleção por pessoa, módulo e submódulo com estado de rascunho.' },
        ].map((item) => (
          <Card key={item.title} size="sm">
            <CardHeader>
              <item.icon className="mb-1 size-5 text-muted-foreground" aria-hidden="true" />
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.text}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Animações e navegação</h2>
        <Card>
          <CardContent className="pt-(--card-spacing)">
            <ol className="grid gap-4 md:grid-cols-3">
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">2</span>
                <div><p className="font-medium">Identificador compartilhado</p><p className="mt-1 text-sm text-muted-foreground">O item ativo usa o mesmo <code>layoutId</code> durante a mudança de rota.</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">1</span>
                <div><p className="font-medium">Elementos posteriores</p><p className="mt-1 text-sm text-muted-foreground">Menu, accordions e painéis usam fade, altura ou deslocamento curto.</p></div>
              </li>
              <li className="flex gap-3">
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">3</span>
                <div><p className="font-medium">Contexto preservado</p><p className="mt-1 text-sm text-muted-foreground">A transição orienta a mudança sem esconder ou atrasar o conteúdo.</p></div>
              </li>
            </ol>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold">Padrão de filtros</h2>
        <Card>
          <CardContent className="pt-(--card-spacing)">
            <div className="grid gap-5 md:grid-cols-[1fr_1fr]">
              <div>
                <h3 className="font-medium">Organização dos campos</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Os filtros principais aparecem na barra. Os secundários ficam no painel lateral, organizados por grupos, com título acima de cada campo. Antes da aplicação, as alterações ficam em um estado temporário.</p>
              </div>
              <div>
                <h3 className="font-medium">Aplicação e remoção</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">Ao aplicar, os filtros ativos aparecem como chips abaixo da barra. Cada chip pode ser removido individualmente e existe uma ação para limpar tudo. O painel usa rodapé fixo com Cancelar e Aplicar.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-base font-semibold">Prompts para reutilização</h2>
          <p className="mt-1 text-sm text-muted-foreground">Copie o prompt que corresponde à funcionalidade e envie à IA junto dos arquivos envolvidos.</p>
        </div>
        {prompts.map((prompt) => (
          <PromptCard key={prompt.id} prompt={prompt} />
        ))}
      </section>
    </div>
  )
}
