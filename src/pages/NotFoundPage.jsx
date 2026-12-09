import React from "react";
import { MapPinOff } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import Button from "../components/ui/Button";
import { EmptyState } from "../components/ui/Feedback";

export default function NotFoundPage() {
  useDocumentTitle("Page not found");
  return (
    <div className="cm-container" style={{ padding: "64px 20px", maxWidth: 640 }}>
      <EmptyState
        icon={MapPinOff}
        title="This page doesn't exist"
        actions={
          <>
            <Button to="/stations">Find stations</Button>
            <Button to="/" variant="secondary">
              Go home
            </Button>
          </>
        }
      >
        The link may be broken or the page may have moved.
      </EmptyState>
    </div>
  );
}
