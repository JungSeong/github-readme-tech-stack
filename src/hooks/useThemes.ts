import axios from "axios";
import { useEffect, useState } from "react";

export const useThemes = () => {
  const [themes, setThemes] = useState<string[]>(["github", "github_dark"]);

  useEffect(() => {
    axios.get<string[]>("/api/themes").then((res) => setThemes(res.data));
  }, []);

  return themes;
};
