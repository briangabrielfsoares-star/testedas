# ICANT — patch para produtos sem limite local

Este patch mantém o CSS e o visual do site iguais. Ele só troca o lugar onde os produtos são salvos.

## Problema
Se o site salva produto/imagem no `localStorage`, sempre vai existir limite do navegador. Com muitas imagens, o admin começa a travar ou parar de salvar.

## Melhor solução
Usar:
- Firestore para dados dos produtos
- Firebase Storage para imagens
- catálogo carregando produtos do banco

Assim não existe limite pequeno do navegador. O limite real passa a ser o plano/custo do Firebase.

## Arquivos
- `firebase-products.js`: funções de adicionar, editar, excluir, listar e importar produtos.
- `firestore.rules`: regras iniciais do Firestore.
- `storage.rules`: regras iniciais do Storage.

## Como aplicar no site atual
1. Coloque `firebase-products.js` dentro do projeto.
2. Preencha `firebaseConfig` com os dados do Firebase.
3. No JavaScript atual do site, troque a leitura de produtos do `localStorage` por:

```js
import { listenProducts } from './firebase-products.js';

listenProducts((products) => {
  state.products = products;
  renderProducts();
});
```

4. No botão de salvar produto do admin, troque o salvamento local por:

```js
import { addProduct, updateProduct } from './firebase-products.js';

await addProduct(productData);
// ou
await updateProduct(productId, productData);
```

5. No upload de imagem, use:

```js
import { uploadProductImage } from './firebase-products.js';

const uploaded = await uploadProductImage(file);
productData.image = uploaded.url;
productData.imagePath = uploaded.path;
```

## Observação importante
Para eu aplicar exatamente no seu site sem alterar CSS, eu preciso dos arquivos do projeto/GitHub. Pela URL da Vercel eu consigo ver o site, mas não consigo editar o deploy direto.
