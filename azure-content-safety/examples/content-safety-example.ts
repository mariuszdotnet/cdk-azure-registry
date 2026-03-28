import { Construct } from "constructs";
import { TerraformStack, TerraformOutput } from "cdktf";
import { AzurermProvider } from "../.gen/providers/azurerm/provider";
import { ResourceGroup } from "../.gen/providers/azurerm/resource-group";
import { ContentSafetyConstruct } from "../lib";

/**
 * Example stack demonstrating ContentSafetyConstruct usage.
 *
 * This creates:
 *  - A resource group
 *  - An Azure Content Safety account with system-assigned managed identity
 */
export class ContentSafetyExampleStack extends TerraformStack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    new AzurermProvider(this, "azurerm", {
      features: [{}],
    });

    const rg = new ResourceGroup(this, "rg", {
      name: "rg-content-safety-example",
      location: "eastus",
    });

    const contentSafety = new ContentSafetyConstruct(this, "content-safety", {
      name: "cs-example-account",
      resourceGroupName: rg.name,
      location: rg.location,
      skuName: "S0",
      customSubdomainName: "cs-example-subdomain",
      localAuthEnabled: false,
      managedIdentities: {
        systemAssigned: true,
      },
      tags: {
        environment: "dev",
        project: "content-safety-demo",
      },
    });

    new TerraformOutput(this, "content-safety-resource-id", {
      value: contentSafety.resourceId,
      description: "The resource ID of the Content Safety account",
    });

    new TerraformOutput(this, "content-safety-endpoint", {
      value: contentSafety.endpoint,
      description: "The endpoint URL of the Content Safety account",
    });

    new TerraformOutput(this, "content-safety-principal-id", {
      value: contentSafety.systemAssignedPrincipalId,
      description:
        "The principal ID of the system-assigned managed identity",
    });
  }
}
