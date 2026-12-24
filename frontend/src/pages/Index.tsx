import { useLocation, useParams } from "react-router-dom";
import Library from "@/pages/Library";
import Workspace from "@/pages/Workspace";
import Wizard from "@/pages/Wizard";
import Characters from "@/pages/Characters";
import Sources from "@/pages/Sources";
import Reader from "@/pages/Reader";
import Settings from "@/pages/Settings";
import Export from "@/pages/Export";

const Index = () => {
  const location = useLocation();
  const params = useParams();

  if (location.pathname.startsWith("/studio") || params.workId) {
    return <Workspace />;
  }

  if (location.pathname.startsWith("/wizard")) {
    return <Wizard />;
  }

  if (location.pathname.startsWith("/characters")) {
    return <Characters />;
  }

  if (location.pathname.startsWith("/materials")) {
    return <Sources />;
  }

  if (location.pathname.startsWith("/read")) {
    return <Reader />;
  }

  if (location.pathname.startsWith("/settings")) {
    return <Settings />;
  }

  if (location.pathname.startsWith("/export")) {
    return <Export />;
  }

  return <Library />;
};

export default Index;
