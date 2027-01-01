# Graph Report - sf-object-creator  (2027-01-01)

## Corpus Check
- 381 files · ~528,383 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 4088 nodes · 13175 edges · 139 communities (136 shown, 3 thin omitted)
- Extraction: 96% EXTRACTED · 4% INFERRED · 0% AMBIGUOUS · INFERRED: 588 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `166367ae`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- builder-fixes.test.js
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- production.js
- llm-stream.test.js
- tabs/soql.js
- core/org-guide.js
- sandboxes.js
- metadata-soap.js
- dev-server.js
- compKey
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- agents-api.js
- tabs/release-history.js
- tabs/org-guide.js
- background.js
- core/access.js
- cmdt-data.js
- mock-release.js
- release-compare.js
- omnistudio.js
- metadata-xml.js
- events.js
- manifest.json
- ai-builder.test.js
- ai.js
- object-builder-rules.js
- deploy-api.js
- llm.js
- metadata-views.js
- soql-restore.js
- release-impact.js
- org-limits-trend.js
- ai-builder-ui.js
- soql-complete.js
- users.js
- metadata-deploy.js
- metadata-save.js
- metadata-flow-scan.js
- package.json
- ai.js
- release-manual.js
- inspector.js
- release-store.js
- docs/FEATURES.md
- zip.js
- handbook.js
- llm-service.js
- metadata-templates.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- apex.js
- object-creator.js
- ai-flows-api.js
- spec.js
- org-oauth.js
- ai-usage.js
- handbook-plus.js
- package.js
- tabs/metadata.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- import.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- import-state.js
- manual-actions.js
- analytics-api.js
- ai-flows.test.js
- mock-sandboxes.js
- index.js
- session-state.js
- sharing-compare.js
- copy-react.cjs
- access-data.js
- mock-access-metadata.js
- mock-flows.js
- ref_node_test
- XML
- core/data-lock.js
- sessionError
- createImportRuns
- import-undo.js
- .deployObject
- ai-flows-ui.js
- chat-history.js
- list-view.js
- ai-mask.js
- record-nav-ui.js
- import-related.test.js
- ai-fallback.test.js
- release-sandboxes.js
- visual-snapshots.js
- ai-flows.test.js
- mock-import.js
- dashboard.js
- createImportUndo
- coverage-run.js
- decompile.js
- release-state.js
- import-map.js
- theme.js
- core/soql.js
- sandbox-backups-refresh.test.js
- tabs/access.js
- compile.js
- unit/import-undo.test.js
- handbook.js
- Metadata browser
- shared/data-lock.js
- mock-events.js
- auto-lock-worker.test.js
- mock-agents.js
- safeCopyText
- logs.js
- org-guide-data.js
- soql-plan.js
- DiffView
- confirmDialog
- bulk.js
- github-settings.js
- org-guide-store.js
- SandShift release center

## God Nodes (most connected - your core abstractions)
1. `App` - 100 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 62 edges
4. `confirmDialog()` - 60 edges
5. `HistoryView()` - 58 edges
6. `escapeSoqlString()` - 56 edges
7. `queryAll()` - 54 edges
8. `FFBadge()` - 49 edges
9. `safeCopyText()` - 49 edges
10. `downloadText()` - 48 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `swap()` --calls--> `toSandboxHosts()`  [EXTRACTED]
  test/unit/sandbox-prod-urls.test.js → addon/core/sandboxes.js
- `makeOrgs()` --indirect_call--> `day()`  [INFERRED]
  scripts/mock-release.js → addon/inspector/tabs/org-limits-trend.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (139 total, 3 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.15
Nodes (25): endpointKind(), flowOutsideReasons(), reEsc(), stripInvalid(), toSandboxHosts(), runAction(), deactivate(), endpoints() (+17 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (79): ALL_TYPES, allowedTestLevels(), arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS (+71 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.10
Nodes (59): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+51 more)

### Community 3 - "builder-fixes.test.js"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 4 - "App"
Cohesion: 0.07
Nodes (3): postToParent(), App, isSetupWelcome()

### Community 5 - "release-deploy.js"
Cohesion: 0.11
Nodes (37): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+29 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.09
Nodes (39): autoLockLabel(), LOCKED, ENV_LABELS, MAX_ORGS, MIN_PIN, MIN_UNLOCK_PIN, pinError(), validateOrg() (+31 more)

### Community 7 - "useFfSession"
Cohesion: 0.14
Nodes (29): formatSoql(), fmtSfCell(), soqlHighlight(), FF_CRC_TABLE, ffCrc32(), ffXmlEscape(), ffZipStore(), toXlsxBlob() (+21 more)

### Community 8 - "production.js"
Cohesion: 0.23
Nodes (16): isLive(), ORG_KIND_FIELDS, ORG_KIND_LABEL, orgKindOf(), found, hostOf(), keyOf(), knownOrgKind() (+8 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.08
Nodes (53): cleanDetail(), friendlyError(), RULES, explainSoql(), suggestSoqlFix(), toCsv(), _ffApiMode, ffApiModeOf() (+45 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (42): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+34 more)

### Community 12 - "sandboxes.js"
Cohesion: 0.11
Nodes (33): addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), backupOrigin(), hostLabel(), id15() (+25 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.15
Nodes (32): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+24 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (61): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+53 more)

### Community 15 - "compKey"
Cohesion: 0.13
Nodes (21): compKey(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY() (+13 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.09
Nodes (23): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Free (test) AI provider (+15 more)

### Community 17 - "report-spec.js"
Cohesion: 0.19
Nodes (21): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+13 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "agents-api.js"
Cohesion: 0.17
Nodes (29): addShared(), child(), isAction(), isLink(), linkNames(), nameOf(), NAMES, outlineText() (+21 more)

### Community 21 - "tabs/release-history.js"
Cohesion: 0.13
Nodes (38): classifyComponents(), compareCounts(), mergeZipFiles(), presetTypes(), splitKey(), typeLabel(), DRIFT_LABELS, driftRows() (+30 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.11
Nodes (40): An, FLOW_KIND_LABEL, handbookPrompt(), suggestedQuestions(), businessPrompt(), orgGuideBusiness(), orgGuideEli5(), EmptyState() (+32 more)

### Community 23 - "background.js"
Cohesion: 0.10
Nodes (47): autoLockMinutes(), CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), dataLock, dropOldUndoCopies() (+39 more)

### Community 24 - "core/access.js"
Cohesion: 0.11
Nodes (36): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+28 more)

### Community 25 - "cmdt-data.js"
Cohesion: 0.23
Nodes (21): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+13 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): splitParentFile(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys, DESCRIBE (+38 more)

### Community 27 - "release-compare.js"
Cohesion: 0.08
Nodes (82): permissionHolders(), AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes() (+74 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (101): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+93 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.16
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "events.js"
Cohesion: 0.10
Nodes (41): ALL_KEPT, codeOf(), NEW_ONLY, textOf(), watchChannels(), handshake(), loop(), send() (+33 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.13
Nodes (28): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+20 more)

### Community 33 - "ai.js"
Cohesion: 0.09
Nodes (41): PROMPT_SENSITIVE_TYPES, askAi(), askAiJson(), checkLwcBundle(), LWC_TARGETS, pascalCase(), validateForm(), validateName() (+33 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.08
Nodes (50): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+42 more)

### Community 35 - "deploy-api.js"
Cohesion: 0.11
Nodes (29): chunk(), keepListRow(), STANDARD_VALUE_SETS, reportSessionExpired(), listAgents(), cancelDeploy(), connFor(), ctxFor() (+21 more)

### Community 36 - "llm.js"
Cohesion: 0.10
Nodes (38): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_MASK_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean() (+30 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.13
Nodes (46): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+38 more)

### Community 38 - "soql-restore.js"
Cohesion: 0.21
Nodes (15): isSfId(), esc(), one(), readUndelete(), undeleteEnvelope(), unesc(), ffRunSummary(), num() (+7 more)

### Community 39 - "release-impact.js"
Cohesion: 0.12
Nodes (32): codeMentions(), flowDeleteReport(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15() (+24 more)

### Community 40 - "org-limits-trend.js"
Cohesion: 0.17
Nodes (24): addPoint(), EVERY_MS, forecast(), isDue(), KEEP_MS, seriesOf(), takeLimits(), TRACKED (+16 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "users.js"
Cohesion: 0.15
Nodes (24): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), usersEnsureDebugLevel(), ffIcon(), ffIsSfId(), ffRecordUrl() (+16 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.13
Nodes (28): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), auraMeta(), classMeta(), compileErrorText() (+20 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "metadata-flow-scan.js"
Cohesion: 0.10
Nodes (37): asList(), CAN_FAIL, countIssues(), ELEMENTS, FLOW_RULES, idsIn(), insideLoop(), issuesText() (+29 more)

### Community 47 - "package.json"
Cohesion: 0.06
Nodes (37): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+29 more)

### Community 48 - "ai.js"
Cohesion: 0.14
Nodes (28): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+20 more)

### Community 49 - "release-manual.js"
Cohesion: 0.20
Nodes (16): detectSteps(), mergeRunbook(), names(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt() (+8 more)

### Community 50 - "inspector.js"
Cohesion: 0.12
Nodes (26): apiVersion, defaultApiVersion, getMyDomain(), InspectorPanel(), SessionBar(), TAB_ROW2, sfConn, onGoToTool() (+18 more)

### Community 51 - "release-store.js"
Cohesion: 0.14
Nodes (32): readZip(), textToBytes(), writeZip(), byNewest(), deleteBackup(), deleteDraft(), deleteRelease(), deleteSnapshot() (+24 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "zip.js"
Cohesion: 0.15
Nodes (22): base64ToBytes(), bytesToBase64(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw() (+14 more)

### Community 54 - "handbook.js"
Cohesion: 0.23
Nodes (20): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowStory(), flowSummary(), ICON, joinConditions() (+12 more)

### Community 55 - "llm-service.js"
Cohesion: 0.08
Nodes (38): setShowUsageToast(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS (+30 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.17
Nodes (26): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), AURA_INTERFACES, AURA_TEMPLATES, auraFiles() (+18 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.11
Nodes (44): normalizeGroupSpec(), listViewXml(), matchUsers(), normalizeRecordSpec(), chartRowsFromRun(), detailRowsFromRun(), toReportMetadata(), activeUsers() (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.18
Nodes (21): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+13 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "apex.js"
Cohesion: 0.11
Nodes (33): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+25 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (44): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), queryHostRecord(), runningAsExtensionPage() (+36 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.17
Nodes (23): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+15 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 67 - "handbook-plus.js"
Cohesion: 0.17
Nodes (24): storyText(), accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage() (+16 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "tabs/metadata.js"
Cohesion: 0.08
Nodes (43): EDITABLE_KINDS, asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES (+35 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.17
Nodes (20): BOOL_TAGS, dataMapperFiles(), dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula() (+12 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.10
Nodes (21): runs-on, steps, runs-on, steps, BROWSER_CHANNEL, jobs, browser, check (+13 more)

### Community 73 - "org-vault.js"
Cohesion: 0.14
Nodes (29): takePendingLogin(), AUTOLOGIN_MARK, CAPTURE_TTL_MS, captureOffer(), dec, deleteOrg(), enc, ENVIRONMENTS (+21 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "import.js"
Cohesion: 0.19
Nodes (17): csvEscape(), csvProblemText(), decodeCsvBytes(), guardFormula(), parseCsv(), toCsv(), unguardFormula(), columnsOf() (+9 more)

### Community 76 - "button.js"
Cohesion: 0.06
Nodes (82): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+74 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "import-state.js"
Cohesion: 0.17
Nodes (20): sf, ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus(), ffBulkIngestUpload(), ffBulkJobCancel() (+12 more)

### Community 80 - "manual-actions.js"
Cohesion: 0.20
Nodes (25): baseUsername(), ACTION_EFFECT, ACTIONS, activateFlows(), activeFlows(), assignPermsets(), copyCustomSettings(), copyGroupMembers() (+17 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.13
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+15 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.09
Nodes (23): dashboardKind, groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+15 more)

### Community 85 - "session-state.js"
Cohesion: 0.06
Nodes (64): addHistory(), apiLinks(), byteSize(), changesOrg(), formatXml(), METHODS, normalizePath(), prettyBody() (+56 more)

### Community 86 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "access-data.js"
Cohesion: 0.17
Nodes (25): combineAccess(), effectiveAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList() (+17 more)

### Community 89 - "mock-access-metadata.js"
Cohesion: 0.43
Nodes (6): accessTables(), iso(), metadataTables(), permissionSetDescribe, PERMS, perms()

### Community 90 - "mock-flows.js"
Cohesion: 0.21
Nodes (9): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SEEDED_FLOW (+1 more)

### Community 91 - "ref_node_test"
Cohesion: 0.07
Nodes (21): org, org, org, byId(), enterPin(), freePort(), loadCsv(), mockOrg() (+13 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/data-lock.js"
Cohesion: 0.08
Nodes (35): AUTO_LOCK_DEFAULT, AUTO_LOCK_MINUTES, lockDue(), AES, dataLockService(), sessionPair(), keyPair(), LOST (+27 more)

### Community 95 - "createImportRuns"
Cohesion: 0.17
Nodes (20): ffBuildBulkCsv(), ffDataResultFiles(), createImportRuns(), collect(), finish(), follow(), keepUndo(), patch() (+12 more)

### Community 96 - "import-undo.js"
Cohesion: 0.11
Nodes (24): cleanUndoCopies(), confirmUndo(), refresh(), heldBack(), NUMERIC, surplusCopies(), UNDO_KEEP_MS, UNDO_KEEP_RUNS (+16 more)

### Community 97 - ".deployObject"
Cohesion: 0.14
Nodes (7): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), escapeSoqlString(), isGuestProfile()

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.19
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 99 - "chat-history.js"
Cohesion: 0.12
Nodes (18): buildChatEntry(), CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState() (+10 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 101 - "ai-mask.js"
Cohesion: 0.18
Nodes (13): createMask(), mask(), token(), unmask(), unmaskData(), isCard(), MASK_NOTE, PHONES (+5 more)

### Community 102 - "record-nav-ui.js"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 103 - "import-related.test.js"
Cohesion: 0.21
Nodes (19): isLookup(), isRelatedKey(), matchFields(), parseRelatedKey(), relatedField(), relatedKey(), relatedTargets(), resolveRelatedKey() (+11 more)

### Community 104 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 105 - "release-sandboxes.js"
Cohesion: 0.21
Nodes (23): licenseOf(), matchSandboxOrg(), nextRefresh(), sandboxNameError(), backupCandidates(), backupRows(), createSandbox(), deleteSandbox() (+15 more)

### Community 106 - "visual-snapshots.js"
Cohesion: 0.13
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 107 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 108 - "mock-import.js"
Cohesion: 0.25
Nodes (13): bin, body(), csv(), fillBin(), importRest(), jobs, jobState(), newId() (+5 more)

### Community 110 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 111 - "createImportUndo"
Cohesion: 0.25
Nodes (17): createImportUndo(), before(), complete(), discard(), forget(), job(), plan(), read() (+9 more)

### Community 112 - "coverage-run.js"
Cohesion: 0.13
Nodes (31): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+23 more)

### Community 113 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 114 - "release-state.js"
Cohesion: 0.17
Nodes (17): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), gitCache, markSending() (+9 more)

### Community 115 - "import-map.js"
Cohesion: 0.13
Nodes (25): FF_NUMBER_TYPES, ffBuildCollectionsChunk(), ffCollectionsChunkSize(), ffFailChunk(), ffFormatSaveErrors(), ffImportRowNum(), ffIsSfId(), ffMappingProblems() (+17 more)

### Community 116 - "theme.js"
Cohesion: 0.21
Nodes (12): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+4 more)

### Community 117 - "core/soql.js"
Cohesion: 0.29
Nodes (13): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit(), soqlTopLimit() (+5 more)

### Community 118 - "sandbox-backups-refresh.test.js"
Cohesion: 0.40
Nodes (4): ctx, live, old, [uat]

### Community 119 - "tabs/access.js"
Cohesion: 0.14
Nodes (18): permSetDisplayName(), summarizeRiskyAccess(), riskyAssignments(), userPermSources(), logsAskLlm(), ACCESS_EMPTY, ACCESS_VIEWS, AccessTab() (+10 more)

### Community 120 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

### Community 121 - "unit/import-undo.test.js"
Cohesion: 0.19
Nodes (12): idChecksum(), isCheckedId(), looksLikeId(), plainId(), undoSpec(), undoUnavailable(), upsertQueries(), [A, B] (+4 more)

### Community 122 - "handbook.js"
Cohesion: 0.23
Nodes (16): flowKind(), asList(), buildHandbook(), flowLibrary(), flowSetsStage(), flowStageValues(), formulaStageValues(), LANES (+8 more)

### Community 123 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

### Community 124 - "shared/data-lock.js"
Cohesion: 0.18
Nodes (19): isSessionKid(), open(), seal(), ask(), lockBytes(), lockInfo(), lockJson(), unlockBytes() (+11 more)

### Community 125 - "mock-events.js"
Cohesion: 0.32
Nodes (7): clients, eventDescribe(), eventObjects, eventsRest(), kept, put(), read()

### Community 126 - "auto-lock-worker.test.js"
Cohesion: 0.20
Nodes (3): local, now, session

### Community 127 - "mock-agents.js"
Cohesion: 0.52
Nodes (6): action(), agentFiles(), agentTables(), sub(), version(), xml()

### Community 128 - "safeCopyText"
Cohesion: 0.33
Nodes (16): fmtDateTime(), fmtNum(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage(), isSfIdLike(), LoginHistoryCard() (+8 more)

### Community 129 - "logs.js"
Cohesion: 0.25
Nodes (17): runSoql(), ffDatetimeLocal(), ffFmtTs(), logsCreateTraceFlag(), logsDeleteApexLog(), logsDeleteTraceFlag(), logsExcerpt(), logsFetchBody() (+9 more)

### Community 130 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

### Community 131 - "soql-plan.js"
Cohesion: 0.29
Nodes (8): LEADS, n(), planText(), readPlan(), adviseQueryPlan(), fetchPlan(), PlanCard(), TONE

### Community 132 - "DiffView"
Cohesion: 0.27
Nodes (10): backtrack(), diffLines(), diffStats(), myers(), sideBySide(), splitLines(), dataMapperDiff(), dataMapperFromText() (+2 more)

### Community 133 - "confirmDialog"
Cohesion: 0.36
Nodes (7): ownStep(), StepsDialog(), confirmDialog(), ConfirmModal(), ensureStyle(), typedConfirm(), TypedModal()

### Community 134 - "bulk.js"
Cohesion: 0.48
Nodes (5): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), bulkOutcome()

### Community 135 - "github-settings.js"
Cohesion: 0.53
Nodes (5): GITHUB_ORIGIN, saveGithubConfig(), testGithub(), GitHubCard(), requestAccess()

### Community 136 - "org-guide-store.js"
Cohesion: 0.60
Nodes (5): forgetBook(), loadBook(), openDb(), saveBook(), tx()

### Community 137 - "SandShift release center"
Cohesion: 0.33
Nodes (6): Metadata workbench, OmniStudio Data Mapper explorer, Org Handbook, package.xml basket, Sandbox Studio, SandShift release center

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Metadata draft editor and Check compile`, `Org Handbook and Technical map`, `Sandbox Studio` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 803 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `button.js`, `SaralForce browser extension`, `inspector.js`, `session-state.js`, `llm-service.js`, `background.js`, `manifest.json`?**
  _High betweenness centrality (0.056) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Metadata draft editor and Check compile` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.047619047619047616 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `confirmDialog` to `release-sandboxes.js`, `logs.js`, `release-deploy.js`, `org-logins-ui.js`, `useFfSession`, `production.js`, `tabs/release-history.js`, `tabs/org-guide.js`, `core/access.js`, `cmdt-data.js`, `release-compare.js`, `events.js`, `soql-restore.js`, `org-limits-trend.js`, `ai-builder-ui.js`, `users.js`, `release-manual.js`, `ai-usage.js`, `tabs/metadata.js`, `import.js`, `session-state.js`, `ai-flows-ui.js`, `release-sandboxes.js`, `coverage-run.js`, `tabs/access.js`?**
  _High betweenness centrality (0.027) - this node is a cross-community bridge._
- **Should `app-tabs.js` be split into smaller, more focused modules?**
  _Cohesion score 0.09523809523809523 - nodes in this community are weakly interconnected._
- **Why does `playwright-core` connect `package.json` to `ref_node_test`, `readme-screenshots.js`?**
  _High betweenness centrality (0.026) - this node is a cross-community bridge._