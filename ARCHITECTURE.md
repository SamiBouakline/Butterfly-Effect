# Butterfly Effect — Architecture

## System overview

The application is a browser-first, offline demonstration. It does not call a hosted language model, vector database, live search provider, or geospatial service.

```mermaid
flowchart TD
  A[Resident concern] --> B[Input validation and normalization]
  B --> C[Naive Bayes classifier]
  C --> D{Confidence and scope checks}
  D -->|Ambiguous| E[Clarifying question]
  E --> C
  D -->|Out of scope or uncertain| F[Stop with explanation]
  D -->|Proceed| G[Opportunity-path selection]
  G --> H[Curated source metadata]
  H --> I[Transparent keyword cross-check]
  I --> J[Evidence and inference separation]
  J --> K[Cited brief and practical next test]
  K --> L[Browser discovery and portfolio UI]
```

## Responsibilities

- `model.js`: tokenization, unigram/bigram features, multinomial Naive Bayes training and prediction, and leave-one-out evaluation.
- `training-data.js`: the small, fictional, hand-labelled training set and clarification metadata.
- `agent.js`: deterministic orchestration, scope/confidence decisions, clarification, opportunity selection, evidence ranking, and brief construction.
- `community.js`: explicit weighted keyword matching used as an independent cross-check; it is not a second trained model.
- `data.js`: curated opportunity paths, source metadata, risks, unknowns, and proposed next tests.
- `app.js`: intake, discovery rendering, portfolio exploration, evidence views, and export.
- `social.js`: browser-local community interactions; posts and reactions are not shared through a backend.

## Evidence semantics

Every result should keep three categories distinct:

1. **Source-supported:** a statement represented by the curated source record. The app links to the publisher's material; it does not retrieve and analyze the complete publication at runtime.
2. **System-inferred:** a proposed connection synthesized from the curated opportunity graph and matching rules.
3. **Community input:** text supplied by the user, which remains in the browser in this demo.

A match is a prompt for investigation, not proof of causation or a recommendation that an intervention will work.

## Model evaluation boundary

The classifier is evaluated on 154 fictional, hand-labelled examples using leave-one-out evaluation. Those metrics characterize performance on that constructed dataset only. They do not establish generalization to real resident submissions. Class scores are ranking signals, not calibrated probabilities.

## Runtime and privacy

The static app is served by `server.mjs`. The browser performs the workflow locally; submitted concern text is not sent to an application server. Browser-local community state is not a multi-user service.
