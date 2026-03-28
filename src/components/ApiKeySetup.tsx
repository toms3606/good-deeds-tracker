import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Key, Eye, EyeOff, Check } from "lucide-react";

interface ApiKeySetupProps {
  apiKey: string;
  onSave: (key: string) => void;
}

export function ApiKeySetup({ apiKey, onSave }: ApiKeySetupProps) {
  const [key, setKey] = useState(apiKey);
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    onSave(key.trim());
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base">
          <Key className="h-4 w-4" />
          API Key
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="space-y-2">
          <Label htmlFor="apiKey" className="text-xs text-muted-foreground">
            Anthropic API Key
          </Label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                id="apiKey"
                type={visible ? "text" : "password"}
                value={key}
                onChange={(e) => setKey(e.target.value)}
                placeholder="sk-ant-..."
                className="pr-10"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full"
                onClick={() => setVisible(!visible)}
              >
                {visible ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            <Button onClick={handleSave} disabled={!key.trim()}>
              {saved ? <Check className="h-4 w-4" /> : "Save"}
            </Button>
          </div>
        </div>
        <p className="text-xs text-muted-foreground">
          Your key is stored locally in your browser and sent only to our server proxy for API calls.
        </p>
      </CardContent>
    </Card>
  );
}
