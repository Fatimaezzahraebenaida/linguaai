#!/usr/bin/env bash
# Parties 6.2 à 6.5 du TP : crée l'App Service et l'identité fédérée (OIDC).
# À coller dans Azure Cloud Shell (https://shell.azure.com, mode Bash).
# Usage : bash azure-setup.sh linguaai-votre-nom
set -euo pipefail

APP="${1:?Donnez un nom unique, par exemple linguaai-votre-nom}"
REPO="Fatimaezzahraebenaida/linguaai"
GROUP="rg-linguaai-mlops"
REGION="${REGION:-francecentral}"
SKU="${SKU:-F1}" # F1 = plan gratuit

az group create --name "$GROUP" --location "$REGION" --output none
az appservice plan create --name "plan-$APP" --resource-group "$GROUP" \
  --location "$REGION" --is-linux --sku "$SKU" --output none
az webapp create --name "$APP" --resource-group "$GROUP" \
  --plan "plan-$APP" --runtime "PYTHON:3.11" --https-only true --output none
az webapp config set --name "$APP" --resource-group "$GROUP" --output none \
  --startup-file "python -m uvicorn app.main:app --host 0.0.0.0 --port 8000"
az webapp config appsettings set --name "$APP" --resource-group "$GROUP" \
  --output none --settings SCM_DO_BUILD_DURING_DEPLOYMENT=true \
  WEBSITES_PORT=8000 LINGUAAI_DATA_DIR=/home/data LINGUAAI_ADMIN=off

az identity create --name "id-$APP" --resource-group "$GROUP" \
  --location "$REGION" --output none
az identity federated-credential create --name github-main \
  --identity-name "id-$APP" --resource-group "$GROUP" --output none \
  --issuer "https://token.actions.githubusercontent.com" \
  --subject "repo:$REPO:ref:refs/heads/main" \
  --audiences "api://AzureADTokenExchange"
PRINCIPAL=$(az identity show --name "id-$APP" --resource-group "$GROUP" --query principalId -o tsv)
SCOPE=$(az webapp show --name "$APP" --resource-group "$GROUP" --query id -o tsv)
sleep 20 # laisse l'identité se propager
az role assignment create --assignee-object-id "$PRINCIPAL" \
  --assignee-principal-type ServicePrincipal \
  --role "Website Contributor" --scope "$SCOPE" --output none

echo
echo "Secrets GitHub :"
echo "  AZURE_CLIENT_ID       = $(az identity show --name "id-$APP" --resource-group "$GROUP" --query clientId -o tsv)"
echo "  AZURE_TENANT_ID       = $(az account show --query tenantId -o tsv)"
echo "  AZURE_SUBSCRIPTION_ID = $(az account show --query id -o tsv)"
echo "Variables GitHub :"
echo "  AZURE_WEBAPP_NAME     = $APP"
echo "  AZURE_WEBAPP_URL      = https://$(az webapp show --name "$APP" --resource-group "$GROUP" --query defaultHostName -o tsv)"
