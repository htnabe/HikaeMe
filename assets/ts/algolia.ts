import { configure, hits, instantsearch, poweredBy, searchBox } from "instantsearch.js";
// @ts-ignore
import params from "@params";
import { algoliasearch, type SearchClient } from "algoliasearch";

const algoliaClient: SearchClient = algoliasearch(params.appId, params.algoliaSearchApiKey);

// initialize instantSearch
// not send requests when the query is empty
const search = instantsearch({
  indexName: params.indexName,
  searchClient: {
    ...algoliaClient,
    search(requests) {
      if (requests.every(({ params }) => !params.query)) {
        return Promise.resolve({
          results: requests.map(() => ({
            hits: [],
            nbHits: 0,
            nbPages: 0,
            page: 0,
            hitsPerPage: 0,
            query: "",
            params: "",
          })),
        });
      }

      return algoliaClient.search(requests);
    },
  },
  routing: false,
  future: {
    preserveSharedStateOnUnmount: false,
  },
});

search.addWidgets([
  searchBox({
    container: "#searchbox",
    placeholder: params.searchPlaceholder || "Search posts",
    showReset: true,
  }),

  ...(["light", "dark"] as const).map((theme) =>
    poweredBy({ container: `#powered-by-algolia-${theme}`, theme })
  ),

  configure({
    hitsPerPage: 5,
  }),

  hits({
    container: "#hits",
    templates: {
      empty: ({}, { html }) => {
        return html`<div>${params.searchNoResults || "No results have been found."}</div>`;
      },
      item: (hit, { html, components, sendEvent }) => {
        return html`
          <div class="search-hit">
            <div>
              <h5>${components.Highlight({ hit, attribute: "title" })}</h5>
              <p class="search-hit-meta">
                <time datetime="${hit.date}">
                  <i class="bi bi-clock" aria-hidden="true"></i>
                  ${hit.date}
                </time>
                <a href="${hit.permalink}">${params.searchReadMore || "Read More >"}</a>
              </p>
            </div>
          </div>
        `;
      },
    },
  }),
]);

search.start();
