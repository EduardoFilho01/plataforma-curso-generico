import { FolderTree, Settings2, Terminal, RefreshCw, Layers } from "lucide-react";

function Step({
  icon: Icon,
  title,
  children,
}: {
  icon: typeof FolderTree;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex gap-3">
      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
        <Icon className="h-[18px] w-[18px]" />
      </span>
      <div className="space-y-1.5">
        <h3 className="font-medium">{title}</h3>
        <div className="text-sm leading-relaxed text-muted">{children}</div>
      </div>
    </div>
  );
}

export function OnboardingGuide() {
  return (
    <div className="space-y-6 rounded-2xl border border-dashed border-border bg-surface/50 p-6 sm:p-8">
      <div>
        <h2 className="text-lg font-semibold">Vamos importar seus cursos 🎬</h2>
        <p className="mt-1 text-sm text-muted">
          Nenhum curso encontrado ainda. Siga os passos abaixo — leva menos de um minuto.
        </p>
      </div>

      <div className="space-y-5">
        <Step icon={FolderTree} title="1. Organize seus vídeos em pastas">
          <p>Crie (ou aponte para) uma pasta com essa estrutura:</p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-surface-2 px-3 py-2 font-mono text-xs">
{`Curso/
 ├─ Nome do Curso/
 │   ├─ 01. Nome do Módulo/
 │   │   ├─ 01. Nome da Aula.mp4
 │   │   └─ 02. Outra Aula.mp4
 │   └─ 02. Outro Módulo/ ...
 └─ Outro Curso/ ...`}
          </pre>
        </Step>

        <Step icon={Settings2} title="2. Aponte o app para essa pasta">
          <p>
            Copie <code className="font-mono">.env.example</code> para{" "}
            <code className="font-mono">.env.local</code> e ajuste{" "}
            <code className="font-mono">CURSO_ROOT</code> com o caminho completo da pasta
            do passo 1.
          </p>
        </Step>

        <Step icon={Terminal} title="3. Gere o catálogo">
          <p>No terminal, na pasta do projeto:</p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-surface-2 px-3 py-2 font-mono text-xs">
            npm run scan
          </pre>
        </Step>

        <Step icon={RefreshCw} title="4. Recarregue esta página">
          <p>Seus cursos vão aparecer logo abaixo, prontos para assistir.</p>
        </Step>

        <Step icon={Layers} title="Depois: organize do seu jeito">
          <p>
            Abra um curso e clique em <strong>&quot;Organizar módulos&quot;</strong> para
            criar blocos e arrastar aulas entre eles — inclusive misturando vídeos de
            pastas diferentes — sem precisar mexer em nada no disco. Progresso e
            anotações continuam funcionando normalmente. Sempre que adicionar vídeos
            novos, rode <code className="font-mono">npm run scan</code> de novo.
          </p>
        </Step>
      </div>
    </div>
  );
}
