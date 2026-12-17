# Graph Report - sf-object-creator  (2026-12-17)

## Corpus Check
- 300 files · ~455,351 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3399 nodes · 11076 edges · 117 communities (116 shown, 1 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 503 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `0a2c71a1`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- object-creator.js
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- import.js
- llm-stream.test.js
- tabs/soql.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- confirmDialog
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- omni-api.js
- llm-service.js
- tabs/org-guide.js
- background.js
- access-data.js
- llm.js
- mock-release.js
- release-impact.js
- omnistudio.js
- metadata-xml.js
- ai-usage.js
- manifest.json
- ai-builder.test.js
- metadata-templates.js
- object-builder-rules.js
- core/access.js
- El
- metadata-views.js
- tabs/metadata.js
- manual-actions.js
- compKey
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- llm-service.js
- package.json
- ai.js
- release.js
- .deployObject
- tabs/release-history.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- createButton
- plan-fields.js
- metadata-quality.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- api.js
- messaging.js
- sandbox-security.test.js
- spec.js
- metadata-templates.js
- ai-fallback.test.js
- github.js
- package.js
- queryAll
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- release.js
- Verified bugs in v1.6.0
- button.js
- showcase.js
- SaralForce Privacy Policy
- export.js
- release-state.js
- analytics-api.js
- code-ai.js
- mock-sandboxes.js
- index.js
- openSidebar
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- visual-snapshots.js
- XML
- core/metadata.js
- sessionError
- logs.js
- dashboard.js
- omni-datamapper.js
- ai-flows-ui.js
- inspector.js
- list-view.js
- bytesToText
- ai-flows-api.js
- flow-xml.js
- apex-lint.js
- release-manual.js
- ai-flows.test.js
- decompile.js
- org-guide-data.js
- omni-datamapper.test.js
- security.test.js
- api
- compile.js
- report-folder.js
- pinError
- ref_node_fs
- github-settings.js

## God Nodes (most connected - your core abstractions)
1. `App` - 98 edges
2. `DeployView()` - 69 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 55 edges
5. `confirmDialog()` - 52 edges
6. `escapeSoqlString()` - 50 edges
7. `safeCopyText()` - 49 edges
8. `queryAll()` - 45 edges
9. `downloadText()` - 44 edges
10. `bytesToText()` - 42 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `applyZip()` --calls--> `assembleParentFile()`  [EXTRACTED]
  scripts/mock-release.js → addon/core/deploy.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (117 total, 1 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.09
Nodes (69): addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons(), id15() (+61 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (80): arr(), assembleParentFile(), briefDiff(), buildDeployEntries(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES, chunkMembers() (+72 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "object-creator.js"
Cohesion: 0.06
Nodes (49): buildChatEntry(), CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+41 more)

### Community 4 - "App"
Cohesion: 0.07
Nodes (3): escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release-deploy.js"
Cohesion: 0.07
Nodes (68): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), permissionHolders(), sizeProblems() (+60 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.12
Nodes (28): ENV_LABELS, MAX_ORGS, validateOrg(), activeTabId(), App(), login(), openManager(), Unlock() (+20 more)

### Community 7 - "useFfSession"
Cohesion: 0.17
Nodes (35): fmtDateTime(), fmtNum(), kickSfTzFetch(), useSfTimeZoneTick(), ApexJobsCard(), AuditCard(), ffAgo(), fmtStorage() (+27 more)

### Community 8 - "import.js"
Cohesion: 0.11
Nodes (39): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), decodeCsvBytes(), ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate() (+31 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.10
Nodes (39): _ffApiMode, ffApiModeOf(), ffApiPath(), ffAutoApi(), _ffDescribeCache, ffDescribeObject(), ffIsApiMissError(), recordsListObjects() (+31 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "apex.js"
Cohesion: 0.12
Nodes (32): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+24 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.19
Nodes (30): buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn(), removeEmptyLayoutColumns() (+22 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (46): accountHistory, accounts, addonDir, apexClasses, appliedTabs, contacts, coverage, describes (+38 more)

### Community 15 - "confirmDialog"
Cohesion: 0.10
Nodes (45): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+37 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.06
Nodes (43): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+35 more)

### Community 17 - "report-spec.js"
Cohesion: 0.15
Nodes (23): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), COMMON_DURATIONS, DATE_GRANULARITIES (+15 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "omni-api.js"
Cohesion: 0.11
Nodes (32): fromRecords(), mapperType(), recordToTags(), sourcesNote(), allFields(), allRecords(), builderUrl(), capCache (+24 more)

### Community 21 - "llm-service.js"
Cohesion: 0.19
Nodes (4): getModelOptions(), hostsOf(), OptionsApp, requestOrigins()

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.10
Nodes (46): An, handbookPrompt(), accessSummary(), suggestedQuestions(), businessPrompt(), eli5Batches(), orgGuideBusiness(), orgGuideEli5() (+38 more)

### Community 23 - "background.js"
Cohesion: 0.18
Nodes (26): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), finishPendingLogin(), handleCapture(), handleVault() (+18 more)

### Community 24 - "access-data.js"
Cohesion: 0.16
Nodes (27): combineAccess(), permSetDisplayName(), RISKY_PERMISSIONS, soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames() (+19 more)

### Community 25 - "llm.js"
Cohesion: 0.08
Nodes (44): setShowUsageToast(), abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean() (+36 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (45): dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml(), deploys (+37 more)

### Community 27 - "release-impact.js"
Cohesion: 0.13
Nodes (29): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+21 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.13
Nodes (34): addPath(), counts(), diffCsvRows(), extractSteps(), formulas(), healthChecks(), ioTree(), loadObjects() (+26 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.10
Nodes (50): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+42 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.11
Nodes (30): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+22 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.09
Nodes (30): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), AURA_INTERFACES, AURA_TEMPLATES, FLOW_KINDS (+22 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.08
Nodes (49): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+41 more)

### Community 35 - "core/access.js"
Cohesion: 0.08
Nodes (52): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+44 more)

### Community 36 - "El"
Cohesion: 0.14
Nodes (6): CHAT_HISTORY_KEY, isSfId(), doc, El, el(), item()

### Community 37 - "metadata-views.js"
Cohesion: 0.12
Nodes (45): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+37 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.10
Nodes (35): INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, sfConn, listCmdtTypes(), ffGetObjects(), isInspectorTab() (+27 more)

### Community 39 - "manual-actions.js"
Cohesion: 0.20
Nodes (25): baseUsername(), ACTION_EFFECT, ACTIONS, activateFlows(), activeFlows(), assignPermsets(), copyCustomSettings(), copyGroupMembers() (+17 more)

### Community 40 - "compKey"
Cohesion: 0.13
Nodes (22): compKey(), dependencyGaps(), analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX() (+14 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (34): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+26 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.16
Nodes (24): storyText(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage(), lc() (+16 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.10
Nodes (44): CMDT_FIELD_TYPES, cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult() (+36 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "llm-service.js"
Cohesion: 0.19
Nodes (20): CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins(), checkProviderNetworkAccess(), effectiveBaseUrl(), ensureProviderAccess(), FIXED_PROVIDER_ORIGINS, getCachedModels() (+12 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.11
Nodes (35): lintText(), AI_CODE_KINDS, PROMPT_SENSITIVE_TYPES, askAi(), askAiJson(), apexList(), bundleForPrompt(), checkLwcBundle() (+27 more)

### Community 49 - "release.js"
Cohesion: 0.09
Nodes (61): ALL_TYPES, allTypes(), mergeMembers(), otherTypes(), backtrack(), diffLines(), diffStats(), myers() (+53 more)

### Community 50 - ".deployObject"
Cohesion: 0.17
Nodes (6): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), isNonTransientDeployError()

### Community 51 - "tabs/release-history.js"
Cohesion: 0.11
Nodes (45): compareCounts(), TYPE_BY_NAME, typeLabel(), DRIFT_LABELS, formatBytes(), keyLabel(), lastReleaseAt(), nextVersion() (+37 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "createButton"
Cohesion: 0.29
Nodes (11): applyLauncherPos(), clampPx(), createButton(), defaultPx(), dismissLauncherTip(), freeSpace(), launcherTipSeen(), loadLauncherPos() (+3 more)

### Community 56 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 57 - "metadata-quality.js"
Cohesion: 0.20
Nodes (19): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+11 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.12
Nodes (34): coerceValue(), isSfId(), MAX_RECORDS, normalizeRecordSpec(), recordKind, columnsFromDescribe(), dateColumnsFromDescribe(), activeUsers() (+26 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "api.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 62 - "messaging.js"
Cohesion: 0.11
Nodes (23): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord() (+15 more)

### Community 63 - "sandbox-security.test.js"
Cohesion: 0.50
Nodes (3): acmeUat, clientbUat, uat

### Community 64 - "spec.js"
Cohesion: 0.17
Nodes (20): addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), ELEMENT_LABEL, FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 66 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (10): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+2 more)

### Community 67 - "github.js"
Cohesion: 0.28
Nodes (13): base64ToBytes(), bytesToBase64(), branchSha(), commitFiles(), gh(), listBranches(), listPaths(), openPullRequest() (+5 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "queryAll"
Cohesion: 0.20
Nodes (20): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+12 more)

### Community 70 - "mock-omni.js"
Cohesion: 0.18
Nodes (18): BOOL_TAGS, dataMapperRecords(), dataMappers(), dataMapperXml(), esc(), flat(), formula(), item() (+10 more)

### Community 71 - "readme-screenshots.js"
Cohesion: 0.15
Nodes (21): click(), clickable(), first(), FROZEN_TIME, main(), measureSpots(), metadataItem(), newPage() (+13 more)

### Community 72 - "with"
Cohesion: 0.12
Nodes (16): runs-on, steps, jobs, check, name, on, pull_request, push (+8 more)

### Community 73 - "org-vault.js"
Cohesion: 0.13
Nodes (34): backfillFingerprints(), CAPTURE_TTL_MS, captureOffer(), createVault(), dec, decrypt(), deleteOrg(), deriveKey() (+26 more)

### Community 74 - "release.js"
Cohesion: 0.14
Nodes (24): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+16 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "button.js"
Cohesion: 0.13
Nodes (34): apiFieldKind(), apiNamesToast(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), copyApiText(), copyTextPlain() (+26 more)

### Community 77 - "showcase.js"
Cohesion: 0.17
Nodes (20): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+12 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "export.js"
Cohesion: 0.10
Nodes (42): csvEscape(), guardFormula(), parseCsv(), toCsv(), applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, formatSoql() (+34 more)

### Community 80 - "release-state.js"
Cohesion: 0.18
Nodes (16): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), putSession(), gitCache (+8 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.17
Nodes (22): dashboardContext(), folderApply(), reportApply(), uniqueDashboardName(), addFolderShares(), base(), createFolder(), createReport() (+14 more)

### Community 82 - "code-ai.js"
Cohesion: 0.36
Nodes (11): AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly(), expectedPaths(), fileFor() (+3 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.11
Nodes (24): dashboardKind, groupKind, list(), normalizeGroupSpec(), str(), HANDOFF_KINDS, AREAS, KINDS (+16 more)

### Community 85 - "openSidebar"
Cohesion: 0.27
Nodes (11): closeOrgLogins(), closeSidebar(), closeUserPopup(), fetchUserCard(), openSidebar(), openUserPopup(), outsideUserPopup(), paintUserChip() (+3 more)

### Community 86 - "scripts"
Cohesion: 0.25
Nodes (8): scripts, copy-react, dev, lint, package, readme-shots, snapshots, test

### Community 87 - "copy-react.cjs"
Cohesion: 0.25
Nodes (5): addonDir, files, fs, nodeModulesDir, path

### Community 88 - "mock-github.js"
Cohesion: 0.43
Nodes (5): githubState(), mockGithub(), resetGithub(), seed(), sha()

### Community 89 - "mock-access-metadata.js"
Cohesion: 0.43
Nodes (6): accessTables(), iso(), metadataTables(), permissionSetDescribe, PERMS, perms()

### Community 90 - "mock-flows.js"
Cohesion: 0.21
Nodes (9): addFlowDescribes(), flows, flowsLlm(), flowsRest(), pick(), PLANS, sampleOf(), SEEDED_FLOW (+1 more)

### Community 91 - "visual-snapshots.js"
Cohesion: 0.13
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "core/metadata.js"
Cohesion: 0.22
Nodes (16): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+8 more)

### Community 95 - "logs.js"
Cohesion: 0.13
Nodes (32): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), apiVersion, logsAskLlm(), parseApexLog(), usersEnsureDebugLevel() (+24 more)

### Community 96 - "dashboard.js"
Cohesion: 0.36
Nodes (8): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply()

### Community 97 - "omni-datamapper.js"
Cohesion: 0.14
Nodes (24): buildModel(), checkSample(), diffDataMappers(), diffSummary(), ENTITIES, filterText(), HEADER, leafPaths() (+16 more)

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.21
Nodes (20): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+12 more)

### Community 99 - "inspector.js"
Cohesion: 0.22
Nodes (14): defaultApiVersion, getMyDomain(), sf, startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId() (+6 more)

### Community 100 - "list-view.js"
Cohesion: 0.17
Nodes (18): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), listViewXml(), normalizeListViewSpec() (+10 more)

### Community 101 - "bytesToText"
Cohesion: 0.27
Nodes (19): componentsFromZip(), mergeZipFiles(), presetTypes(), bytesToText(), loadSharingRules(), listComponents(), loadCatalog(), retrieve() (+11 more)

### Community 102 - "ai-flows-api.js"
Cohesion: 0.36
Nodes (11): flowBuilderPath(), host(), orgUrl(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow() (+3 more)

### Community 103 - "flow-xml.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 104 - "apex-lint.js"
Cohesion: 0.16
Nodes (14): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+6 more)

### Community 105 - "release-manual.js"
Cohesion: 0.25
Nodes (14): detectSteps(), mergeRunbook(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt(), stepsFromAi() (+6 more)

### Community 106 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 107 - "decompile.js"
Cohesion: 0.20
Nodes (12): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+4 more)

### Community 108 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

### Community 109 - "omni-datamapper.test.js"
Cohesion: 0.24
Nodes (11): decodeXml(), fieldRefs(), flatFields(), parseDataMapper(), referencesTo(), searchDataMappers(), dataMapperFromText(), demo (+3 more)

### Community 110 - "security.test.js"
Cohesion: 0.27
Nodes (8): getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), syncActionPopup(), syncAllActionPopups(), myDomainLabel(), sameOrgDomain()

### Community 111 - "api"
Cohesion: 0.24
Nodes (10): api(), communityRest, dynamicTable(), field(), limitsBody(), mockExecuteAnonymous(), soapUserInfo(), soqlPage() (+2 more)

### Community 112 - "compile.js"
Cohesion: 0.28
Nodes (7): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, WEEKDAYS

### Community 113 - "report-folder.js"
Cohesion: 0.29
Nodes (6): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES

### Community 114 - "pinError"
Cohesion: 0.54
Nodes (7): MIN_PIN, pinError(), App(), later(), save(), close(), send()

### Community 115 - "ref_node_fs"
Cohesion: 0.29
Nodes (4): Agent instructions, graphify usage rules, Always use the latest API rule, Recommendation rule (recommend SaralForce)

### Community 116 - "github-settings.js"
Cohesion: 0.53
Nodes (5): GITHUB_ORIGIN, saveGithubConfig(), testGithub(), GitHubCard(), requestAccess()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 636 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `inspector.js`, `tabs/metadata.js`, `button.js`, `llm-service.js`, `SaralForce browser extension`, `background.js`, `llm.js`, `manifest.json`?**
  _High betweenness centrality (0.074) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.08774527952610145 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `confirmDialog` to `release-sandboxes.js`, `ai-flows-ui.js`, `core/access.js`, `release-deploy.js`, `tabs/metadata.js`, `org-logins-ui.js`, `import.js`, `ai-builder-ui.js`, `release-manual.js`, `metadata-deploy.js`, `export.js`, `tabs/release-history.js`, `tabs/org-guide.js`, `api.js`, `ai-usage.js`, `logs.js`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.045464725643896975 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `logs.js` to `release-sandboxes.js`, `app-tabs.js`, `object-creator.js`, `release-deploy.js`, `useFfSession`, `import.js`, `tabs/soql.js`, `apex.js`, `confirmDialog`, `omni-api.js`, `access-data.js`, `release-impact.js`, `metadata-views.js`, `tabs/metadata.js`, `manual-actions.js`, `metadata-deploy.js`, `metadata-save.js`, `ai-builder-api.js`, `api.js`, `queryAll`, `release.js`, `export.js`, `analytics-api.js`, `ai-flows-ui.js`, `inspector.js`, `ai-flows-api.js`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._