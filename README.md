# CDKTF Azure Constructs

A collection of reusable [CDKTF](https://developer.hashicorp.com/terraform/cdktf) (TypeScript) constructs for provisioning Azure resources using native `azurerm` provider resources.

Each module is a self-contained CDKTF project with its own dependencies, provider bindings, and example stacks.

## Available Modules

| Module | Description |
|--------|-------------|
| [`azure-content-safety`](./azure-content-safety/) | Azure Content Safety account (`azurerm_cognitive_account` with `kind = "ContentSafety"`) with managed identity and private endpoint support |

## Prerequisites

- [Node.js](https://nodejs.org/) >= 18
- [Terraform CLI](https://developer.hashicorp.com/terraform/downloads) >= 1.9, < 2.0
- [CDKTF CLI](https://developer.hashicorp.com/terraform/cdktf) (`npm install -g cdktf-cli`)

## Getting Started

Each module is independent. To work with a specific module:

```bash
cd <module-name>
npm install
cdktf get      # generate provider bindings
cdktf synth    # synthesize Terraform JSON
cdktf deploy   # deploy to Azure
```

## Adding a New Module

1. Create a new directory at the repo root (e.g., `azure-<resource-name>/`)
2. Add `package.json`, `tsconfig.json`, and `cdktf.json` for the module
3. Implement your construct in `lib/` and add examples in `examples/`
4. Add a `README.md` to the module directory
5. Update the table above with a link to the new module

## License

This project is licensed under the [MIT License](./LICENSE).
