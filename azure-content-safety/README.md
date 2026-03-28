# cdktf-azure-content-safety

A CDKTF (TypeScript) reusable construct for **Azure Content Safety** using native `azurerm` provider resources (`azurerm_cognitive_account` + `azurerm_private_endpoint`), following patterns from the [Azure Verified Module `avm-res-cognitiveservices-account`](https://registry.terraform.io/modules/Azure/avm-res-cognitiveservices-account/azurerm/latest).

## Features

- Native `azurerm_cognitive_account` with `kind = "ContentSafety"` — no module wrapper
- **Managed identity** — system-assigned, user-assigned, or both
- **Private endpoints** — native `azurerm_private_endpoint` with DNS zone group support
- Sensible defaults (SKU `S0`, public access enabled)
- Fully type-safe props and outputs

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [Terraform CLI](https://developer.hashicorp.com/terraform/downloads) >= 1.9, < 2.0
- [CDKTF CLI](https://developer.hashicorp.com/terraform/cdktf) (`npm install -g cdktf-cli`)

## Setup

```bash
npm install
cdktf get    # generate provider bindings in .gen/
```

## Usage

### As a construct in your own stack

```typescript
import { ContentSafetyConstruct } from "./lib";

const contentSafety = new ContentSafetyConstruct(this, "content-safety", {
  name: "my-content-safety",
  resourceGroupName: "my-rg",
  location: "eastus",
  skuName: "S0",
  customSubdomainName: "my-cs-subdomain",
  managedIdentities: {
    systemAssigned: true,
  },
});

// Access outputs
contentSafety.resourceId;
contentSafety.endpoint;
contentSafety.systemAssignedPrincipalId;
```

### With private endpoints

```typescript
new ContentSafetyConstruct(this, "content-safety-private", {
  name: "my-cs-private",
  resourceGroupName: "my-rg",
  location: "eastus",
  customSubdomainName: "my-cs-private-subdomain",
  publicNetworkAccessEnabled: false,
  managedIdentities: { systemAssigned: true },
  privateEndpoints: {
    pe1: {
      name: "pe-content-safety",
      subnetId: "/subscriptions/.../subnets/pe-subnet",
      privateDnsZoneIds: [
        "/subscriptions/.../privateDnsZones/privatelink.cognitiveservices.azure.com",
      ],
    },
  },
});
```

### Run the example

```bash
cd azure-content-safety
npm install
cdktf get                  # generate provider bindings
cdktf synth                # synthesize Terraform JSON
cdktf diff                 # preview changes
cdktf deploy               # deploy to Azure
```

## Project structure

```
azure-content-safety/
├── cdktf.json                          # CDKTF configuration (azurerm provider only)
├── main.ts                             # App entry point (runs example stack)
├── package.json                        # Dependencies and scripts
├── tsconfig.json                       # TypeScript configuration
├── lib/
│   ├── content-safety-construct.ts     # Reusable ContentSafetyConstruct (native resources)
│   └── index.ts                        # Barrel export
├── examples/
│   └── content-safety-example.ts       # Example stack with managed identity
├── .gen/                               # Auto-generated bindings (cdktf get)
└── cdktf.out/                          # Synthesized Terraform JSON (cdktf synth)
```

## Construct Props

| Prop | Type | Required | Default | Description |
|------|------|----------|---------|-------------|
| `name` | `string` | Yes | — | Name of the Content Safety account |
| `resourceGroupName` | `string` | Yes | — | Resource group name |
| `location` | `string` | Yes | — | Azure region |
| `skuName` | `string` | No | `"S0"` | `"F0"` (free) or `"S0"` (standard) |
| `customSubdomainName` | `string` | No | — | Required for private endpoints / network ACLs |
| `publicNetworkAccessEnabled` | `boolean` | No | `false` | Allow public network access |
| `localAuthEnabled` | `boolean` | No | `true` | Enable key-based auth |
| `tags` | `Record<string, string>` | No | — | Resource tags |
| `managedIdentities` | `ManagedIdentityConfig` | No | — | System/user-assigned MI |
| `privateEndpoints` | `Record<string, ContentSafetyPrivateEndpointConfig>` | No | — | Private endpoint map |

## Outputs

| Output | Description |
|--------|-------------|
| `resourceId` | ARM resource ID |
| `endpoint` | Content Safety endpoint URL |
| `contentSafetyName` | Account name |
| `systemAssignedPrincipalId` | System MI principal ID (if enabled) |

## Architecture

This construct uses **native azurerm provider resources**, following patterns from the Azure Verified Module [`avm-res-cognitiveservices-account`](https://registry.terraform.io/modules/Azure/avm-res-cognitiveservices-account/azurerm/latest):

- `azurerm_cognitive_account` — the Content Safety account (`kind = "ContentSafety"`)
- `azurerm_private_endpoint` — one per entry in `privateEndpoints`, auto-wired with `private_service_connection` pointing to the cognitive account
