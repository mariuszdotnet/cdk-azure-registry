import { Construct } from "constructs";
import { CognitiveAccount } from "../.gen/providers/azurerm/cognitive-account";
import { PrivateEndpoint } from "../.gen/providers/azurerm/private-endpoint";

/**
 * Managed identity configuration.
 */
export interface ManagedIdentityConfig {
  /** Enable system-assigned managed identity. */
  readonly systemAssigned?: boolean;
  /** Resource IDs of user-assigned managed identities. */
  readonly userAssignedResourceIds?: string[];
}

/**
 * Private endpoint configuration.
 */
export interface ContentSafetyPrivateEndpointConfig {
  /** Resource ID of the subnet to deploy the private endpoint in. */
  readonly subnetId: string;
  /** Name of the private endpoint. */
  readonly name: string;
  /** Resource group name for the private endpoint. Defaults to the Content Safety resource group. */
  readonly resourceGroupName?: string;
  /** Azure location. Defaults to the Content Safety location. */
  readonly location?: string;
  /** Name of the private DNS zone group. */
  readonly privateDnsZoneGroupName?: string;
  /** Resource IDs of private DNS zones to associate. */
  readonly privateDnsZoneIds?: string[];
  /** Subresource names for the private service connection. Defaults to ["account"]. */
  readonly subresourceNames?: string[];
  /** Tags for the private endpoint. */
  readonly tags?: { [key: string]: string };
}

/**
 * Props for the ContentSafetyConstruct.
 */
export interface ContentSafetyConstructProps {
  /** Name of the Content Safety account. */
  readonly name: string;
  /** Resource group name. */
  readonly resourceGroupName: string;
  /** Azure region. */
  readonly location: string;
  /** SKU name. Valid values for Content Safety: "F0" (free) or "S0" (standard). Defaults to "S0". */
  readonly skuName?: string;
  /** Custom subdomain name for token-based auth. Required when using private endpoints or network ACLs. */
  readonly customSubdomainName?: string;
  /** Whether public network access is allowed. Defaults to false. */
  readonly publicNetworkAccessEnabled?: boolean;
  /** Whether local (key-based) authentication is enabled. Defaults to true. */
  readonly localAuthEnabled?: boolean;
  /** Tags to assign to the resource. */
  readonly tags?: { [key: string]: string };
  /** Managed identity configuration. */
  readonly managedIdentities?: ManagedIdentityConfig;
  /** Private endpoints to create. Keys are arbitrary identifiers. */
  readonly privateEndpoints?: { [key: string]: ContentSafetyPrivateEndpointConfig };
}

/**
 * A CDKTF construct for Azure Content Safety using native azurerm resources,
 * following patterns from avm-res-cognitiveservices-account.
 *
 * Creates an `azurerm_cognitive_account` with `kind = "ContentSafety"` and
 * optionally provisions `azurerm_private_endpoint` resources.
 */
export class ContentSafetyConstruct extends Construct {
  /** The underlying cognitive account resource. */
  public readonly account: CognitiveAccount;
  /** Map of created private endpoints, keyed by the same keys as the input. */
  public readonly privateEndpointResources: { [key: string]: PrivateEndpoint } = {};

  constructor(
    scope: Construct,
    id: string,
    props: ContentSafetyConstructProps
  ) {
    super(scope, id);

    const identity = this.buildIdentity(props.managedIdentities);

    this.account = new CognitiveAccount(this, "account", {
      name: props.name,
      resourceGroupName: props.resourceGroupName,
      location: props.location,
      kind: "ContentSafety",
      skuName: props.skuName ?? "S0",
      customSubdomainName: props.customSubdomainName,
      publicNetworkAccessEnabled: props.publicNetworkAccessEnabled ?? false,
      localAuthEnabled: props.localAuthEnabled,
      tags: props.tags,
      identity,
    });

    if (props.privateEndpoints) {
      for (const [key, peConfig] of Object.entries(props.privateEndpoints)) {
        this.privateEndpointResources[key] = new PrivateEndpoint(
          this,
          `pe-${key}`,
          {
            name: peConfig.name,
            resourceGroupName: peConfig.resourceGroupName ?? props.resourceGroupName,
            location: peConfig.location ?? props.location,
            subnetId: peConfig.subnetId,
            tags: peConfig.tags,
            privateServiceConnection: {
              name: `${peConfig.name}-connection`,
              privateConnectionResourceId: this.account.id,
              isManualConnection: false,
              subresourceNames: peConfig.subresourceNames ?? ["account"],
            },
            privateDnsZoneGroup:
              peConfig.privateDnsZoneIds && peConfig.privateDnsZoneIds.length > 0
                ? {
                    name: peConfig.privateDnsZoneGroupName ?? "default",
                    privateDnsZoneIds: peConfig.privateDnsZoneIds,
                  }
                : undefined,
          }
        );
      }
    }
  }

  private buildIdentity(
    config?: ManagedIdentityConfig
  ): { type: string; identityIds?: string[] } | undefined {
    if (!config) return undefined;

    const hasSystem = config.systemAssigned ?? false;
    const hasUser =
      config.userAssignedResourceIds && config.userAssignedResourceIds.length > 0;

    if (hasSystem && hasUser) {
      return {
        type: "SystemAssigned, UserAssigned",
        identityIds: config.userAssignedResourceIds,
      };
    }
    if (hasSystem) {
      return { type: "SystemAssigned" };
    }
    if (hasUser) {
      return {
        type: "UserAssigned",
        identityIds: config.userAssignedResourceIds,
      };
    }
    return undefined;
  }

  /** The ARM resource ID of the Content Safety account. */
  get resourceId(): string {
    return this.account.id;
  }

  /** The endpoint URL for the Content Safety account. */
  get endpoint(): string {
    return this.account.endpoint;
  }

  /** The name of the Content Safety account. */
  get contentSafetyName(): string {
    return this.account.name;
  }

  /** The principal ID of the system-assigned managed identity (if enabled). */
  get systemAssignedPrincipalId(): string {
    return this.account.identity.principalId;
  }
}
