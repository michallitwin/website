import {
  siClaudecode, siDocker, siFastapi, siGit, siGithubactions, siLanggraph, siNumpy, siOllama, siPandas,
  siPydantic, siPytest, siPython, siPytorch, siRuff, siScikitlearn, siStreamlit, siUv,
} from "simple-icons";

const ICONS: Record<string, { path: string; hex: string }> = {
  Python: siPython,
  FastAPI: siFastapi,
  Pydantic: siPydantic,
  "scikit-learn": siScikitlearn,
  pandas: siPandas,
  NumPy: siNumpy,
  Streamlit: siStreamlit,
  LangGraph: siLanggraph,
  Ollama: siOllama,
  Git: siGit,
  "GitHub Actions": siGithubactions,
  Docker: siDocker,
  pytest: siPytest,
  Ruff: siRuff,
  uv: siUv,
  "Claude Code": siClaudecode,
  PyTorch: siPytorch,
};

export type Tool = { name: string; icon?: { path: string; hex: string } };

/** Tools without a logo in the icon set are shown with their first letters. */
export function toTool(name: string): Tool {
  const icon = ICONS[name];
  return { name, icon: icon && { path: icon.path, hex: icon.hex } };
}
