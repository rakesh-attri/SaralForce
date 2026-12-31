# Graph Report - sf-object-creator  (2026-12-28)

## Corpus Check
- 301 files · ~459,559 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3428 nodes · 11162 edges · 106 communities (104 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 504 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `06ccf419`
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
- ref_node_assert
- llm-stream.test.js
- tabs/soql.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- coverage-run.js
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- metadata-templates.js
- llm-service.js
- tabs/org-guide.js
- background.js
- deploy-errors.js
- .deployObject
- mock-release.js
- release.js
- omnistudio.js
- metadata-xml.js
- ai-usage.js
- manifest.json
- ai-builder.test.js
- metadata-templates.js
- object-builder-rules.js
- core/access.js
- llm.js
- metadata-views.js
- tabs/metadata.js
- release-impact.js
- metadata-quality.js
- ai-builder-ui.js
- soql-complete.js
- handbook-plus.js
- metadata-deploy.js
- metadata-save.js
- ai-fallback.test.js
- package.json
- ai.js
- plan-editor-ui.js
- theme.js
- release-state.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- tabs/access.js
- core/metadata.js
- access-data.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- inspector.js
- object-creator.js
- flow-xml.js
- spec.js
- takePendingLogin
- org-guide-store.js
- github.js
- package.js
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- Verified bugs in v1.6.0
- button.js
- showcase.js
- SaralForce Privacy Policy
- export.js
- analytics-api.js
- apex-lint.js
- mock-sandboxes.js
- index.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- visual-snapshots.js
- XML
- release-compare.js
- sessionError
- logs.js
- dashboard.js
- ai-flows-ui.js
- list-view.js
- deploy-api.js
- ai-flows-api.js
- release-manual.js
- ai-flows.test.js
- decompile.js
- org-guide-data.js
- security.test.js
- compile.js
- pinError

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
- `finish()` --indirect_call--> `ctx()`  [INFERRED]
  addon/core/ai-builder/engine.js → test/unit/manual-steps.test.js
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `statusOf()` --calls--> `classifyComponents()`  [EXTRACTED]
  test/unit/compare-indent.test.js → addon/core/deploy.js
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (106 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.06
Nodes (97): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), endpointKind(), flowOutsideReasons() (+89 more)

### Community 1 - "deploy.js"
Cohesion: 0.05
Nodes (70): ALL_TYPES, allowedTestLevels(), arr(), assembleParentFile(), briefDiff(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES (+62 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (60): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject(), idList() (+52 more)

### Community 3 - "builder-fixes.test.js"
Cohesion: 0.07
Nodes (21): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+13 more)

### Community 4 - "App"
Cohesion: 0.08
Nodes (3): buildChatEntry(), upsertChat(), App

### Community 5 - "release-deploy.js"
Cohesion: 0.08
Nodes (57): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), permissionHolders(), sizeProblems() (+49 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.13
Nodes (25): ENV_LABELS, MAX_ORGS, validateOrg(), activeTabId(), App(), login(), openManager(), Unlock() (+17 more)

### Community 7 - "useFfSession"
Cohesion: 0.16
Nodes (38): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), useSfTimeZoneTick(), ffFmtTs(), ApexJobsCard(), AuditCard() (+30 more)

### Community 8 - "ref_node_assert"
Cohesion: 0.07
Nodes (45): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+37 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.10
Nodes (23): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), CLAUDE_DEFAULT_MODEL, ClaudeProvider, headers(), stopReasonError() (+15 more)

### Community 10 - "tabs/soql.js"
Cohesion: 0.08
Nodes (53): PROMPT_SENSITIVE_TYPES, askAiJson(), pickObjectsForPrompt(), apexAiCheck(), ASK_ORG_SYSTEM, CODE_KIND_BRIEF, DEPLOY_CHAT_SYSTEM, describeForPrompt() (+45 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.10
Nodes (40): layoutGraph(), noOverlap(), sizeOf(), wrapText(), anchor(), apexFacts(), areaRanking(), asList() (+32 more)

### Community 12 - "apex.js"
Cohesion: 0.13
Nodes (30): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+22 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.13
Nodes (34): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+26 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "coverage-run.js"
Cohesion: 0.12
Nodes (32): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+24 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.08
Nodes (29): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Free (test) AI provider (+21 more)

### Community 17 - "report-spec.js"
Cohesion: 0.19
Nodes (21): arr(), CHART_FROM_SF, CHART_TYPE_MAP, CHART_TYPES, chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS, DATE_GRANULARITIES (+13 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (33): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+25 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 21 - "llm-service.js"
Cohesion: 0.06
Nodes (47): setShowUsageToast(), openInspectorInNewTab(), GITHUB_ORIGIN, saveGithubConfig(), testGithub(), CELEBRATE_VARIANT_KEY, CELEBRATE_VARIANTS, checkOrigins() (+39 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.09
Nodes (38): An, FLOW_KIND_LABEL, handbookPrompt(), parseCitations(), suggestedQuestions(), businessPrompt(), GUIDE_TYPES, askOrg() (+30 more)

### Community 23 - "background.js"
Cohesion: 0.15
Nodes (30): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), finishPendingLogin(), forgetPendingLogins(), handleCapture() (+22 more)

### Community 24 - "deploy-errors.js"
Cohesion: 0.15
Nodes (18): analyzeFailures(), CATEGORIES, classifyProblem(), failuresPromptText(), groupText(), NO_NAMED_FIX(), NO_NAMED_WHY(), normalizeProblem() (+10 more)

### Community 25 - ".deployObject"
Cohesion: 0.16
Nodes (7): isDuplicateError(), isRelationshipCollisionError(), PROFILE_ALIASES, relationshipCollisionName(), buildRecordTypeXml(), escapeSoqlString(), isGuestProfile()

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (46): splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp(), critRule(), deployResultXml() (+38 more)

### Community 27 - "release.js"
Cohesion: 0.10
Nodes (65): allTypes(), compareCounts(), mergeMembers(), typeLabel(), packageCount(), filterComboOptions(), SearchSelect(), loadCatalog() (+57 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (103): togglePackageMember(), addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers() (+95 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (24): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListViewXml(), buildObjectXml(), buildProfileXml(), buildRecordTypeVisibilityXml() (+16 more)

### Community 30 - "ai-usage.js"
Cohesion: 0.10
Nodes (51): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+43 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.13
Nodes (28): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+20 more)

### Community 33 - "metadata-templates.js"
Cohesion: 0.09
Nodes (31): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+23 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.13
Nodes (30): API_NAME_MAX_BASE, DEFAULT_AUTONUMBER_FORMAT, FIELD_TYPE_ALIASES, FIELD_TYPE_VALUES, findBalancedEnd(), firstObjectIn(), FORMULA_WORDS, formulaUnknownFields() (+22 more)

### Community 35 - "core/access.js"
Cohesion: 0.12
Nodes (29): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+21 more)

### Community 36 - "llm.js"
Cohesion: 0.11
Nodes (34): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+26 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.08
Nodes (66): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+58 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.07
Nodes (53): eli5Batches(), INSPECTOR_TABS, InspectorPanel(), SessionBar(), TAB_ROW2, explainMetadata(), orgGuideBusiness(), orgGuideEli5() (+45 more)

### Community 39 - "release-impact.js"
Cohesion: 0.12
Nodes (31): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+23 more)

### Community 40 - "metadata-quality.js"
Cohesion: 0.19
Nodes (20): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+12 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.11
Nodes (35): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+27 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.17
Nodes (23): storyText(), accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), checklistProgress(), explainFlexiPage() (+15 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.10
Nodes (43): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+35 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.18
Nodes (24): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), EDITABLE_KINDS, editDraftFromSource(), langForPath() (+16 more)

### Community 46 - "ai-fallback.test.js"
Cohesion: 0.23
Nodes (9): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+1 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.19
Nodes (22): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+14 more)

### Community 49 - "plan-editor-ui.js"
Cohesion: 0.20
Nodes (18): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+10 more)

### Community 50 - "theme.js"
Cohesion: 0.18
Nodes (13): applyTheme(), getThemePreference(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark() (+5 more)

### Community 51 - "release-state.js"
Cohesion: 0.13
Nodes (39): componentsFromZip(), bytesToText(), readZip(), textToBytes(), writeZip(), loadSharingRules(), byNewest(), deleteBackup() (+31 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.12
Nodes (24): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Metadata draft editor and Check compile, Export (Data API / Bulk API 2.0), Import (+16 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.14
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "tabs/access.js"
Cohesion: 0.13
Nodes (25): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), splitPick() (+17 more)

### Community 56 - "core/metadata.js"
Cohesion: 0.22
Nodes (16): asList(), conditionText(), elementDetails(), elementNext(), erLayout(), FLOW_ELEMENT_TYPES, FLOW_TYPES, flowSteps() (+8 more)

### Community 57 - "access-data.js"
Cohesion: 0.17
Nodes (25): combineAccess(), effectiveAccess(), soqlIdList(), capped(), fieldPermRows(), loadCompareData(), loadPermFieldNames(), loadPermSetList() (+17 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.11
Nodes (44): normalizeGroupSpec(), listViewXml(), matchUsers(), normalizeRecordSpec(), chartRowsFromRun(), detailRowsFromRun(), toReportMetadata(), activeUsers() (+36 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.18
Nodes (21): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+13 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "inspector.js"
Cohesion: 0.24
Nodes (13): defaultApiVersion, getMyDomain(), startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId(), getPKCEParameters() (+5 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (48): saveInspectorState(), getParentOrigin(), isFromTrustedParent(), isLoopbackOrigin(), isSalesforceOrigin(), isTrustedFrameOrigin(), postToParent(), queryHostRecord() (+40 more)

### Community 63 - "flow-xml.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (20): apiNameOf(), addFaultHandling(), arr(), autoFixFlow(), diffSpecs(), directFix(), FAULTABLE, FLOW_TYPES (+12 more)

### Community 65 - "takePendingLogin"
Cohesion: 0.47
Nodes (6): takePendingLogin(), isIdentityPage(), isLoginPath(), landedSignedIn(), pendingGuides(), pendingMatches()

### Community 66 - "org-guide-store.js"
Cohesion: 0.60
Nodes (5): forgetBook(), loadBook(), openDb(), saveBook(), tx()

### Community 67 - "github.js"
Cohesion: 0.15
Nodes (22): base64ToBytes(), bytesToBase64(), crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw() (+14 more)

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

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
Cohesion: 0.12
Nodes (38): AUTOLOGIN_MARK, backfillFingerprints(), CAPTURE_TTL_MS, captureOffer(), createVault(), dec, decrypt(), deleteOrg() (+30 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "Verified bugs in v1.6.0"
Cohesion: 0.19
Nodes (14): Getting around (launcher, tool bar, tours), SaralForce v2.0 Discovery Report, Proposed architecture direction, Verified bugs in v1.6.0, Code health findings, Session id leaked to page sessionStorage, SaralForce v2.0 Plan, Decision: no build step, native ES modules (+6 more)

### Community 76 - "button.js"
Cohesion: 0.08
Nodes (67): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+59 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "export.js"
Cohesion: 0.09
Nodes (52): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), csvEscape(), decodeCsvBytes(), guardFormula(), parseCsv() (+44 more)

### Community 81 - "analytics-api.js"
Cohesion: 0.13
Nodes (23): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES, dashboardContext(), folderApply() (+15 more)

### Community 82 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.09
Nodes (23): dashboardKind, groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE (+15 more)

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
Cohesion: 0.12
Nodes (10): [cmd, a, b], FROZEN_TIME, root, shotsDir, TABS, THEMES, files, inspectorDir (+2 more)

### Community 92 - "XML"
Cohesion: 0.40
Nodes (3): XML, parseResponse(), buildRequest()

### Community 93 - "release-compare.js"
Cohesion: 0.08
Nodes (46): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), inRange(), sourceMemberDeletes(), trustedDate() (+38 more)

### Community 95 - "logs.js"
Cohesion: 0.09
Nodes (52): applyDefaultLimit(), escapeSoqlLike(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit() (+44 more)

### Community 96 - "dashboard.js"
Cohesion: 0.26
Nodes (11): COMPONENT_TYPES, dashboardApiName(), dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc(), dashboardApply() (+3 more)

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.19
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.17
Nodes (25): chunk(), keepListRow(), reportSessionExpired(), cancelDeploy(), connFor(), ctxFor(), currentOrgConn(), deployStatus() (+17 more)

### Community 102 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 105 - "release-manual.js"
Cohesion: 0.23
Nodes (15): detectSteps(), mergeRunbook(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt(), stepsFromAi() (+7 more)

### Community 106 - "ai-flows.test.js"
Cohesion: 0.17
Nodes (14): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+6 more)

### Community 107 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 108 - "org-guide-data.js"
Cohesion: 0.33
Nodes (12): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+4 more)

### Community 110 - "security.test.js"
Cohesion: 0.25
Nodes (9): findLiveSession(), getAllCookies(), getCookie(), listLoggedInOrgs(), resolveSfHost(), syncActionPopup(), syncAllActionPopups(), myDomainLabel() (+1 more)

### Community 112 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

### Community 114 - "pinError"
Cohesion: 0.54
Nodes (7): MIN_PIN, pinError(), App(), later(), save(), close(), send()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)`, `API Explorer`, `Code Coverage` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 640 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `tabs/metadata.js` to `button.js`, `ai-fallback.test.js`, `SaralForce browser extension`, `llm-service.js`, `background.js`, `inspector.js`, `object-creator.js`, `manifest.json`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `Access (Compare, Sharing, Risky, Approvals)` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.05879120879120879 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `logs.js` to `release-sandboxes.js`, `ai-flows-ui.js`, `release-deploy.js`, `tabs/metadata.js`, `org-logins-ui.js`, `ref_node_assert`, `ai-builder-ui.js`, `release-manual.js`, `metadata-deploy.js`, `coverage-run.js`, `export.js`, `release-state.js`, `tabs/org-guide.js`, `tabs/access.js`, `release.js`, `ai-usage.js`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.04667268894911172 - nodes in this community are weakly interconnected._
- **Why does `apiVersion` connect `logs.js` to `release-sandboxes.js`, `app-tabs.js`, `release-deploy.js`, `useFfSession`, `ref_node_assert`, `tabs/soql.js`, `apex.js`, `coverage-run.js`, `release.js`, `omnistudio.js`, `metadata-views.js`, `tabs/metadata.js`, `release-impact.js`, `metadata-deploy.js`, `metadata-save.js`, `access-data.js`, `ai-builder-api.js`, `inspector.js`, `object-creator.js`, `export.js`, `analytics-api.js`, `ai-flows-ui.js`, `deploy-api.js`, `ai-flows-api.js`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._