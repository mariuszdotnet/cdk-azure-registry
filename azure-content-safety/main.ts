import { App } from "cdktf";
import { ContentSafetyExampleStack } from "./examples/content-safety-example";

const app = new App();

new ContentSafetyExampleStack(app, "content-safety-example");

app.synth();
