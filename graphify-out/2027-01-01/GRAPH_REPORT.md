# Graph Report - sf-object-creator  (2027-01-01)

## Corpus Check
- 335 files · ~497,752 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 9 file(s) not represented in the graph (top: .css 5, (none) 3, .csv 1)

## Summary
- 3765 nodes · 12137 edges · 122 communities (120 shown, 2 thin omitted)
- Extraction: 95% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 549 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7ecbce29`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- release-sandboxes.js
- deploy.js
- app-tabs.js
- El
- App
- release-deploy.js
- org-logins-ui.js
- useFfSession
- session-state.js
- llm-stream.test.js
- records.js
- core/org-guide.js
- apex.js
- metadata-soap.js
- dev-server.js
- approvals.js
- SaralForce browser extension
- report-spec.js
- tour-runner.js
- log-profile.js
- release-compare.js
- export.js
- tabs/org-guide.js
- background.js
- tabs/access.js
- cmdt-data.js
- mock-release.js
- release.js
- omnistudio.js
- metadata-xml.js
- inspector-panel.js
- manifest.json
- ai-builder.test.js
- metadata-new.js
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
- metadata-flow-scan.js
- package.json
- ai.js
- release-manual.js
- inspector.js
- tabs/release-history.js
- docs/FEATURES.md
- sharing-compare.js
- handbook.js
- llm-service.js
- metadata-templates.js
- access-data.js
- ai-builder-api.js
- handbook-export.js
- mock-analytics.js
- record-nav-ui.js
- object-creator.js
- ai-flows-api.js
- spec.js
- org-oauth.js
- ai-usage.js
- Metadata browser
- package.js
- splitKey
- mock-omni.js
- readme-screenshots.js
- with
- org-vault.js
- sf-client.js
- import-run.js
- button.js
- showcase.js
- SaralForce Privacy Policy
- import-state.js
- shared/csv.js
- analytics-api.js
- ai-flows.test.js
- mock-sandboxes.js
- index.js
- palette.js
- scripts
- copy-react.cjs
- mock-github.js
- mock-access-metadata.js
- mock-flows.js
- visual-snapshots.js
- XML
- org-login-worker.test.js
- sessionError
- logs.js
- import-undo.test.js
- .deployObject
- ai-flows-ui.js
- import-run.test.js
- list-view.js
- deploy-api.js
- apex-lint.js
- pinError
- ai-fallback.test.js
- import-map.js
- org-guide-data.js
- ai-flows.test.js
- mock-import.js
- dashboard.js
- export.js
- coverage-run.js
- decompile.js
- release-state.js
- import-related.test.js
- theme.js
- plan-fields.js
- friendly-error.js
- import-undo-ui.js
- compile.js
- report-folder.js

## God Nodes (most connected - your core abstractions)
1. `App` - 100 edges
2. `DeployView()` - 73 edges
3. `useFfSession()` - 60 edges
4. `HistoryView()` - 58 edges
5. `escapeSoqlString()` - 52 edges
6. `confirmDialog()` - 52 edges
7. `safeCopyText()` - 49 edges
8. `queryAll()` - 49 edges
9. `downloadText()` - 46 edges
10. `FFBadge()` - 44 edges

## Surprising Connections (you probably didn't know these)
- `No analytics, no backend, no data sharing` --semantically_similar_to--> `Safety, privacy and limits`  [INFERRED] [semantically similar]
  PRIVACY.md → docs/FEATURES.md
- `MDAPI` --calls--> `textToBytes()`  [EXTRACTED]
  test/unit/source-format-types.test.js → addon/core/zip.js
- `docs/FEATURES.md` --references--> `Getting around (launcher, tool bar, tours)`  [EXTRACTED]
  README.md → docs/FEATURES.md
- `rules()` --calls--> `scanFlow()`  [EXTRACTED]
  test/unit/flow-scan.test.js → addon/core/flow-scan.js
- `makeStore()` --calls--> `createImportRuns()`  [EXTRACTED]
  test/unit/import-run.test.js → addon/inspector/shared/import-run.js

## Import Cycles
- 2-file cycle: `addon/inspector.js -> addon/utils.js -> addon/inspector.js`
- 2-file cycle: `addon/inspector/tabs/metadata-new.js -> addon/inspector/tabs/metadata-views.js -> addon/inspector/tabs/metadata-new.js`

## Hyperedges (group relationships)
- **v2.0 phased plan** — docs_v2_plan_phase0, docs_v2_plan_phase1, docs_v2_plan_phase2, docs_v2_plan_phase3, docs_v2_plan_phase4 [EXTRACTED 0.95]
- **HTML pages sharing React + SLDS stack** — addon_object_creator, addon_options, test_smoke, addon_react, addon_react_dom, addon_styles_slds_slds [EXTRACTED 1.00]
- **SandShift release flow** — readme_sandshift, readme_package_xml_basket, readme_sandbox_studio, readme_omnistudio [INFERRED 0.65]
- **Privacy and legal docs** — privacy, third_party_notices, docs_features_safety_privacy [INFERRED 0.75]

## Communities (122 total, 2 thin omitted)

### Community 0 - "release-sandboxes.js"
Cohesion: 0.05
Nodes (112): baseUsername(), addIds(), ageDays(), ageTone(), asList(), backupMatchesOrg(), backupOrigin(), endpointKind() (+104 more)

### Community 1 - "deploy.js"
Cohesion: 0.04
Nodes (89): ALL_TYPES, arr(), briefDiff(), changesForPrompt(), CHILD_TAGS, CHILD_TYPES, classifyComponents(), compKey() (+81 more)

### Community 2 - "app-tabs.js"
Cohesion: 0.09
Nodes (61): escapeSoqlString(), bestTabSetting(), explainTabAccess(), tabAccessReport(), appTabsResolveCurrentUserId(), accessPermissionSet(), ensureTabVisibleForUser(), grantObject() (+53 more)

### Community 3 - "El"
Cohesion: 0.22
Nodes (3): El, el(), item()

### Community 4 - "App"
Cohesion: 0.06
Nodes (5): buildChatEntry(), upsertChat(), escapeSoqlString(), App, isGuestProfile()

### Community 5 - "release-deploy.js"
Cohesion: 0.06
Nodes (67): analyzePlan(), apexLoopIssues(), apiVersionOf(), hardcodedIds(), isTestClass(), overwriteRisks(), sizeProblems(), stripComments() (+59 more)

### Community 6 - "org-logins-ui.js"
Cohesion: 0.11
Nodes (30): ENV_LABELS, MIN_PIN, activeTabId(), App(), login(), openManager(), Unlock(), submit() (+22 more)

### Community 7 - "useFfSession"
Cohesion: 0.16
Nodes (38): fmtDateTime(), fmtNum(), fmtSfCell(), kickSfTzFetch(), useSfTimeZoneTick(), ffFmtTs(), ApexJobsCard(), AuditCard() (+30 more)

### Community 8 - "session-state.js"
Cohesion: 0.29
Nodes (17): addHistory(), apiLinks(), byteSize(), formatXml(), METHODS, normalizePath(), prettyBody(), REST_PRESETS (+9 more)

### Community 9 - "llm-stream.test.js"
Cohesion: 0.11
Nodes (22): n(), usageFromClaude(), usageFromGemini(), usageFromOpenAI(), ClaudeProvider, headers(), stopReasonError(), finishCheck() (+14 more)

### Community 10 - "records.js"
Cohesion: 0.17
Nodes (25): ffApiPath(), ffAutoApi(), ffFmtRelative(), HistoryPanel(), FriendlyError(), sadInfoCell(), sadTypeGlyph(), buildDetailRows() (+17 more)

### Community 11 - "core/org-guide.js"
Cohesion: 0.09
Nodes (44): layoutGraph(), noOverlap(), sizeOf(), wrapText(), aiInputFor(), anchor(), apexFacts(), areaRanking() (+36 more)

### Community 12 - "apex.js"
Cohesion: 0.12
Nodes (32): apexErrorForAi(), fixDropsCode(), fixSummary(), norm(), APEX_LOG_LEVELS, buildExecuteAnonymousEnvelope(), CATEGORIES, categoryLevel() (+24 more)

### Community 13 - "metadata-soap.js"
Cohesion: 0.15
Nodes (33): isSfId(), buildLayoutItem(), CUSTOMLINK_AFTER, ensureLayoutCustomLinks(), findLayoutItemTemplate(), fixCustomLinksWithFields(), layoutNeedsRepair(), pickLayoutFieldColumn() (+25 more)

### Community 14 - "dev-server.js"
Cohesion: 0.05
Nodes (56): accountHistory, accounts, addonDir, apexClasses, api(), appliedTabs, communityRest, contacts (+48 more)

### Community 15 - "approvals.js"
Cohesion: 0.29
Nodes (15): soqlIdList(), fieldPermRows(), objectPermRows(), systemPermRows(), userPermSources(), queryAll(), UserAccessCheck(), approvalAction() (+7 more)

### Community 16 - "SaralForce browser extension"
Cohesion: 0.08
Nodes (27): Access (Compare, Sharing, Risky, Approvals), AI Object Builder, API Explorer, App Tab Manager, Code Coverage, Development commands, Export (Data API / Bulk API 2.0), Getting around (launcher, tool bar, themes) (+19 more)

### Community 17 - "report-spec.js"
Cohesion: 0.14
Nodes (26): reportKind, arr(), CHART_FROM_SF, CHART_TYPES, chartRowsFromRun(), chartTypeFromSalesforce(), columnsFromDescribe(), COMMON_DURATIONS (+18 more)

### Community 18 - "tour-runner.js"
Cohesion: 0.13
Nodes (34): compareVersions(), isTourDone(), lastSeenVersion(), markTourDone(), markVersionSeen(), pendingReleaseNotes(), resetTours(), save() (+26 more)

### Community 19 - "log-profile.js"
Cohesion: 0.15
Nodes (20): describe(), ENDS, finish(), groupBy(), insights(), lineNo(), ms(), normalizeQuery() (+12 more)

### Community 20 - "release-compare.js"
Cohesion: 0.10
Nodes (42): permissionHolders(), inRange(), trustedDate(), buildDeployEntries(), chunkMembers(), compareCounts(), dependencyGaps(), deployExtraFiles() (+34 more)

### Community 21 - "export.js"
Cohesion: 0.12
Nodes (29): formatSoql(), explainSoql(), columnsOf(), flattenRecord(), _ffApiMode, ffApiModeOf(), _ffDescribeCache, ffGetObjects() (+21 more)

### Community 22 - "tabs/org-guide.js"
Cohesion: 0.10
Nodes (41): storyText(), handbookPrompt(), checklistProgress(), businessPrompt(), eli5Batches(), askOrg(), orgGuideBusiness(), orgGuideEli5() (+33 more)

### Community 23 - "background.js"
Cohesion: 0.09
Nodes (45): CAPTURE_MESSAGES, captureKey(), checkCapture(), currentCapture(), currentVersion(), findLiveSession(), finishPendingLogin(), forgetPendingLogins() (+37 more)

### Community 24 - "tabs/access.js"
Cohesion: 0.13
Nodes (25): diffSummary(), filterMatrix(), markUnreadSections(), matchPermSet(), matchUser(), mergeCompareData(), pickKey(), splitPick() (+17 more)

### Community 25 - "cmdt-data.js"
Cohesion: 0.24
Nodes (20): cmdtRecordXml(), cmdtTypeXml(), createMetadataBody(), deleteMetadataBody(), esc(), mergedRecord(), parseCreateResult(), toApiName() (+12 more)

### Community 26 - "mock-release.js"
Cohesion: 0.08
Nodes (50): assembleParentFile(), parsePackageXml(), splitParentFile(), dataMapperFiles(), omniProcessFiles(), applyZip(), baseObject(), comp() (+42 more)

### Community 27 - "release.js"
Cohesion: 0.11
Nodes (58): AUDIT_PHRASES, auditDelete(), auditPermissionEdits(), buildChanges(), changeCounts(), sourceMemberDeletes(), allTypes(), mergeMembers() (+50 more)

### Community 28 - "omnistudio.js"
Cohesion: 0.05
Nodes (103): addPath(), buildModel(), checkSample(), counts(), decodeXml(), diffCsvRows(), diffDataMappers(), diffSummary() (+95 more)

### Community 29 - "metadata-xml.js"
Cohesion: 0.15
Nodes (28): buildAnyFieldXml(), buildCompactLayoutXml(), buildFieldXml(), buildLayoutXml(), buildListMetadataBody(), buildListViewXml(), buildObjectXml(), buildProfileXml() (+20 more)

### Community 30 - "inspector-panel.js"
Cohesion: 0.17
Nodes (18): InspectorPanel(), SessionBar(), TAB_ROW2, goToTool(), keepQuery(), onGoToTool(), subs, metadataTargetFromUrl() (+10 more)

### Community 31 - "manifest.json"
Cohesion: 0.06
Nodes (34): action, default_icon, default_popup, default_title, background, service_worker, type, commands (+26 more)

### Community 32 - "ai-builder.test.js"
Cohesion: 0.12
Nodes (29): builderSystem(), builderUser(), buildStep(), contextFor(), finish(), GUESS, MAX_QUESTIONS, mergeQuestions() (+21 more)

### Community 33 - "metadata-new.js"
Cohesion: 0.09
Nodes (33): AURA_ORDER, bundleCreateOrder(), hasSecurityEnforced(), isSecurityEnforcedError(), securityEnforcedToUserMode(), CMDT_FIELD_TYPES, AURA_INTERFACES, AURA_TEMPLATES (+25 more)

### Community 34 - "object-builder-rules.js"
Cohesion: 0.09
Nodes (48): Check(), csv(), Dependencies(), ExistingFieldDetails(), FEATURES, FieldDetails(), FieldSuggest(), Input() (+40 more)

### Community 35 - "core/access.js"
Cohesion: 0.12
Nodes (29): ACCESS, baseColumnLabels(), buildCompareMatrix(), buildRoleGroupMatrix(), CHILD_ACCESS, columnLabels(), COMPARE_PARTS, decodeXml() (+21 more)

### Community 36 - "llm.js"
Cohesion: 0.11
Nodes (35): abortError(), AI_LEAN_KEY, AI_LIMIT_KEY, AI_REUSE_KEY, aiBigLimit(), aiBudget(), aiLean(), aiReuse() (+27 more)

### Community 37 - "metadata-views.js"
Cohesion: 0.12
Nodes (45): apexOutline(), attrs(), auraOutline(), countAll(), depthAt(), FORMULA_WORDS, formulaFields(), formulaFunctions() (+37 more)

### Community 38 - "tabs/metadata.js"
Cohesion: 0.09
Nodes (41): emptyPackageXml(), EDITABLE_KINDS, asList(), buildPackageXml(), conditionText(), elementDetails(), elementNext(), erLayout() (+33 more)

### Community 39 - "release-impact.js"
Cohesion: 0.10
Nodes (35): codeMentions(), groupRefs(), IMPACT_TYPES, impactForPrompt(), impactVerdict(), verdictFromFindings(), id15(), pct() (+27 more)

### Community 40 - "metadata-quality.js"
Cohesion: 0.16
Nodes (23): DUP_KEYS, duplicateGroups(), fmtNum(), isBlank(), norm(), NUMERIC, profileFields(), qualityFields() (+15 more)

### Community 41 - "ai-builder-ui.js"
Cohesion: 0.12
Nodes (33): AIB_HISTORY_KEY, AIB_HISTORY_LIMIT, loadBuilds(), readAll(), removeBuild(), saveBuild(), restoreSession(), AiBuilder() (+25 more)

### Community 42 - "soql-complete.js"
Cohesion: 0.15
Nodes (24): applyCompletion(), childObjectFor(), clauseAt(), CLAUSES, closeParenAfter(), fieldItems(), KEYWORDS_AFTER, maskNested() (+16 more)

### Community 43 - "handbook-plus.js"
Cohesion: 0.15
Nodes (28): An, accessSummary(), askContext(), asList(), buildChecklist(), changesSince(), explainFlexiPage(), lc() (+20 more)

### Community 44 - "metadata-deploy.js"
Cohesion: 0.16
Nodes (24): auraMeta(), classMeta(), compileErrorText(), draftPackage(), draftTestOptions(), esc(), isTest(), PACKAGE_KINDS (+16 more)

### Community 45 - "metadata-save.js"
Cohesion: 0.19
Nodes (23): AURA_SUFFIX, auraPath(), changedFiles(), CONTAINER_MEMBER, containerName(), editDraftFromSource(), langForPath(), newApexClasses() (+15 more)

### Community 46 - "metadata-flow-scan.js"
Cohesion: 0.10
Nodes (37): asList(), CAN_FAIL, countIssues(), ELEMENTS, FLOW_RULES, idsIn(), insideLoop(), issuesText() (+29 more)

### Community 47 - "package.json"
Cohesion: 0.09
Nodes (28): dependencies, react@^18.2.0, react-dom@^18.2.0, description, devDependencies, eslint@^9.39.5, eslint-plugin-react-hooks@^5.2.0, globals@^15.15.0 (+20 more)

### Community 48 - "ai.js"
Cohesion: 0.13
Nodes (37): lintText(), AI_CODE_KINDS, AURA_FILES, balanced(), checkCodeBundle(), classRole(), clean(), codeOnly() (+29 more)

### Community 49 - "release-manual.js"
Cohesion: 0.23
Nodes (14): detectSteps(), mergeRunbook(), pendingPreSteps(), runbookProgress(), sortRunbook(), STEP_CATALOG, stepsForPrompt(), stepsFromAi() (+6 more)

### Community 50 - "inspector.js"
Cohesion: 0.16
Nodes (16): defaultApiVersion, getMyDomain(), reportSessionExpired(), startSalesforceLogin(), Constants, getBrowserType(), getClientId(), getExtensionId() (+8 more)

### Community 51 - "tabs/release-history.js"
Cohesion: 0.11
Nodes (38): crc32(), CRC_TABLE, dec, deflateRaw(), enc, inflateRaw(), textToBytes(), writeZip() (+30 more)

### Community 52 - "docs/FEATURES.md"
Cohesion: 0.17
Nodes (16): docs/FEATURES.md, Access (Compare, Sharing, Risky access, Approvals), API Explorer, App Tab Manager, Code Coverage, Export (Data API / Bulk API 2.0), Import, Debug Logs and Profile (+8 more)

### Community 53 - "sharing-compare.js"
Cohesion: 0.17
Nodes (25): ACCESS, buildSharingPageMatrix(), describeSharingDiff(), differs(), markUnreadSharing(), objOfKey(), SETTING_LABELS, settingLabel() (+17 more)

### Community 54 - "handbook.js"
Cohesion: 0.13
Nodes (35): actionText(), asList(), ELEMENT_KEYS, elementsOf(), flowKind(), flowStory(), flowSummary(), ICON (+27 more)

### Community 55 - "llm-service.js"
Cohesion: 0.06
Nodes (51): setShowUsageToast(), showUsageToast(), openInspectorInNewTab(), Celebrate(), CONFETTI_COLORS, GITHUB_ORIGIN, saveGithubConfig(), testGithub() (+43 more)

### Community 56 - "metadata-templates.js"
Cohesion: 0.24
Nodes (22): APEX_TEMPLATES, apexClassSource(), apexController(), apexControllerTest(), apexTriggerSource(), auraFiles(), buildDraft(), fieldLabel() (+14 more)

### Community 57 - "access-data.js"
Cohesion: 0.21
Nodes (19): combineAccess(), capped(), loadCompareData(), loadPermFieldNames(), loadPermSetList(), loadPermSetsWithPerms(), loadRoleGroupData(), loadRoleGroupList() (+11 more)

### Community 58 - "ai-builder-api.js"
Cohesion: 0.12
Nodes (30): normalizeGroupSpec(), listViewXml(), apiNameOf(), normalizePermSetSpec(), coerceValue(), isSfId(), MAX_RECORDS, normalizeRecordSpec() (+22 more)

### Community 59 - "handbook-export.js"
Cohesion: 0.20
Nodes (19): arrowPath(), DIAGRAM_KINDS, diagramSvg(), EDGE, esc(), legendKinds(), shapePath(), anchor() (+11 more)

### Community 60 - "mock-analytics.js"
Cohesion: 0.12
Nodes (25): aggValue(), analyticsLlm(), analyticsRest(), analyticsSoap(), analyticsState(), answersOf(), cell(), COLS (+17 more)

### Community 61 - "record-nav-ui.js"
Cohesion: 0.21
Nodes (19): childLists(), historyRows(), historySource(), nameFieldOf(), NAMELESS, parentLinks(), parentNameField(), parentNameQuery() (+11 more)

### Community 62 - "object-creator.js"
Cohesion: 0.06
Nodes (51): CHAT_HISTORY_KEY, CHAT_HISTORY_LIMIT, chatTime(), chatToState(), INTERRUPTED_DEPLOY_MSG, loadChatHistory(), loadInspectorState(), loadPersistedState() (+43 more)

### Community 63 - "ai-flows-api.js"
Cohesion: 0.47
Nodes (9): flowBuilderPath(), activateFlow(), flowExists(), loadFlowVersion(), quote(), saveFlow(), tooling(), toolingQuery() (+1 more)

### Community 64 - "spec.js"
Cohesion: 0.19
Nodes (18): arr(), autoFixFlow(), diffSpecs(), directFix(), ELEMENT_LABEL, FAULTABLE, FLOW_TYPES, logicProblem() (+10 more)

### Community 65 - "org-oauth.js"
Cohesion: 0.16
Nodes (24): base64url(), buildAuthUrl(), DEFAULT_CLIENT_ID, exchangeCode(), makePkce(), OAUTH_SCOPE, postForm(), postToken() (+16 more)

### Community 66 - "ai-usage.js"
Cohesion: 0.10
Nodes (49): bare(), costOf(), formatCost(), PRICE_OVERRIDES_KEY, priceFor(), PRICES, PRICES_CHECKED, addToTotals() (+41 more)

### Community 67 - "Metadata browser"
Cohesion: 0.29
Nodes (8): Metadata draft editor and Check compile, Metadata browser, OmniStudio Data Mappers, Org Handbook and Technical map, package.xml basket, Sandbox Studio, SandShift release center, Schema viewer and Data quality

### Community 68 - "package.js"
Cohesion: 0.13
Nodes (12): addonDir, centrals, centralSize, distDir, end, EXCLUDE, listFiles(), locals (+4 more)

### Community 69 - "splitKey"
Cohesion: 0.21
Nodes (16): fileWeight(), splitKey(), UNDELETABLE_TYPES, names(), DRIFT_LABELS, driftRows(), formatBytes(), keyLabel() (+8 more)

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
Cohesion: 0.11
Nodes (44): takePendingLogin(), AUTOLOGIN_MARK, backfillFingerprints(), captureOffer(), createVault(), dec, deleteOrg(), deriveKey() (+36 more)

### Community 74 - "sf-client.js"
Cohesion: 0.21
Nodes (14): abortError(), AUTH_FORBIDDEN, createSfClient(), request(), delay(), firstCode(), firstMessage(), formatSalesforceErrors() (+6 more)

### Community 75 - "import-run.js"
Cohesion: 0.13
Nodes (16): countCsvRecords(), endOfFirstRecord(), mergeCsvChunks(), normalizeLocator(), BULK_FILES, bulkOutcome(), ffOutcomeUnknown(), ffRunSummary() (+8 more)

### Community 76 - "button.js"
Cohesion: 0.06
Nodes (81): apiFieldKind(), apiNamesToast(), applyLauncherPos(), buildApiChip(), buildApiKindChip(), buttonLabel(), checkSaveOffer(), clampPx() (+73 more)

### Community 77 - "showcase.js"
Cohesion: 0.15
Nodes (22): CHAPTERS, FEATURES, forPersona(), PERSONAS, searchFeatures(), STOP, TAB_LABELS, UNRELEASED_FEATURES (+14 more)

### Community 78 - "SaralForce Privacy Policy"
Cohesion: 0.18
Nodes (11): goodbye.html (uninstall farewell page), Feature highlights section and reinstall CTA, Uninstall feedback form (redacts secrets, POSTs to configured endpoint), Safety, privacy and limits, Settings and AI providers (Free test provider), SaralForce Privacy Policy, Policy: AI features run only on click, using user-supplied provider key, What the extension accesses (sid cookie, org data, LLM key) (+3 more)

### Community 79 - "import-state.js"
Cohesion: 0.17
Nodes (21): sf, ffBulkFetch(), ffBulkIngestClose(), ffBulkIngestCreate(), ffBulkIngestResults(), ffBulkIngestStatus(), ffBulkIngestUpload(), ffBulkJobCancel() (+13 more)

### Community 80 - "shared/csv.js"
Cohesion: 0.47
Nodes (7): csvEscape(), csvProblemText(), guardFormula(), parseCsv(), toCsv(), unguardFormula(), stripAttributes()

### Community 81 - "analytics-api.js"
Cohesion: 0.12
Nodes (33): activeUsers(), allObjects(), dashboardContext(), describeOf(), folderApply(), folderContext(), groupContext(), listViewContext() (+25 more)

### Community 82 - "ai-flows.test.js"
Cohesion: 0.33
Nodes (9): ELEMENT_LISTS, esc(), flowPackageXml(), flowToXml(), NODE_LISTS, orderedKeys(), writeValue(), isSandbox() (+1 more)

### Community 83 - "mock-sandboxes.js"
Cohesion: 0.40
Nodes (9): addSandboxChecklistMock(), body(), bulkJobs, iso(), newProc(), reset(), resetSandboxes(), sandboxRest() (+1 more)

### Community 84 - "index.js"
Cohesion: 0.13
Nodes (17): groupKind, list(), str(), HANDOFF_KINDS, AREAS, KINDS, API_NAME_RE, low() (+9 more)

### Community 85 - "palette.js"
Cohesion: 0.12
Nodes (28): escapeSosl(), findRecords(), inRecords(), LIMITS, META_KINDS, NAME_FIELDS, norm(), objectActions() (+20 more)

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

### Community 93 - "org-login-worker.test.js"
Cohesion: 0.20
Nodes (3): local, opened, session

### Community 95 - "logs.js"
Cohesion: 0.12
Nodes (35): escapeSoqlLike(), friendlyCloneError(), INTERNAL_TYPES, isExternalUserType(), apiVersion, sfConn, logsAskLlm(), parseApexLog() (+27 more)

### Community 96 - "import-undo.test.js"
Cohesion: 0.08
Nodes (38): dropOldUndoCopies(), idChecksum(), isCheckedId(), isSfId(), cleanUndoCopies(), createImportUndo(), before(), complete() (+30 more)

### Community 97 - ".deployObject"
Cohesion: 0.16
Nodes (7): isDuplicateError(), isRelationshipCollisionError(), matchProfileFullName(), PROFILE_ALIASES, relationshipCollisionName(), isNonTransientDeployError(), sortFieldsForDeploy()

### Community 98 - "ai-flows-ui.js"
Cohesion: 0.20
Nodes (21): addRecent(), AiFlows(), condText(), errText(), FaultTool(), FixIt(), FlowChat(), FlowPicker() (+13 more)

### Community 99 - "import-run.test.js"
Cohesion: 0.40
Nodes (14): ffBuildBulkCsv(), ffDataResultFiles(), createImportRuns(), collect(), finish(), follow(), keepUndo(), patch() (+6 more)

### Community 100 - "list-view.js"
Cohesion: 0.21
Nodes (14): LIST_OPERATORS, LIST_SCOPES, listViewApiName(), listViewKind, listViewSoql(), listViewToken(), normalizeListViewSpec(), quote() (+6 more)

### Community 101 - "deploy-api.js"
Cohesion: 0.11
Nodes (34): chunk(), keepListRow(), base64ToBytes(), bytesToBase64(), cancelDeploy(), connFor(), ctxFor(), currentOrgConn() (+26 more)

### Community 102 - "apex-lint.js"
Cohesion: 0.36
Nodes (10): argCount(), closeParen(), FAKE_APIS, lineOf(), LINT_MAX_CHARS, lintApex(), lintFiles(), lintLwcJs() (+2 more)

### Community 103 - "pinError"
Cohesion: 0.67
Nodes (6): pinError(), App(), later(), save(), close(), send()

### Community 104 - "ai-fallback.test.js"
Cohesion: 0.19
Nodes (11): allFailedMessage(), COOLDOWN_MS, endpointOrder(), failoverReason(), abortError(), FreeTestProvider, resetFreeState(), state (+3 more)

### Community 105 - "import-map.js"
Cohesion: 0.13
Nodes (22): FF_NUMBER_TYPES, ffBuildCollectionsChunk(), ffFailChunk(), ffFormatSaveErrors(), ffImportRowNum(), ffIsSfId(), ffMappingProblems(), ffMapSaveResults() (+14 more)

### Community 106 - "org-guide-data.js"
Cohesion: 0.30
Nodes (13): COMMON_OBJECTS, idList(), inChunks(), loadGuideData(), loadHandbookExtras(), loadRecordAccess(), loadRecordPages(), pool() (+5 more)

### Community 107 - "ai-flows.test.js"
Cohesion: 0.16
Nodes (15): chatSystem(), chatUser(), contextText(), parsePlan(), planSystem(), planUser(), SAMPLES, specSystem() (+7 more)

### Community 108 - "mock-import.js"
Cohesion: 0.30
Nodes (11): body(), csv(), importRest(), jobs, jobState(), newId(), nextStamp(), received (+3 more)

### Community 110 - "dashboard.js"
Cohesion: 0.23
Nodes (12): COMPONENT_TYPES, dashboardApiName(), dashboardKind, dashboardPackageXml(), dashboardXml(), findReport(), normalizeDashboardSpec(), xmlEsc() (+4 more)

### Community 111 - "export.js"
Cohesion: 0.15
Nodes (20): applyDefaultLimit(), FORMAT_MAJORS, FORMAT_MINORS, maskNested(), maskStrings(), soqlFromObject(), soqlNeedsLimit(), soqlTopLimit() (+12 more)

### Community 112 - "coverage-run.js"
Cohesion: 0.15
Nodes (28): abortableItems(), coverageLineMap(), coveringTestClasses(), extractMethodSource(), groupTestResults(), isSfId(), nextPoll(), parseStackTrace() (+20 more)

### Community 113 - "decompile.js"
Cohesion: 0.22
Nodes (11): arr(), connectorKeys, decompileFlow(), ELEMENT_KEYS, GENERATED, mergeKept(), OP_BACK, target() (+3 more)

### Community 114 - "release-state.js"
Cohesion: 0.16
Nodes (18): dateInZone(), daysAgoInZone(), offsetAt(), parts(), whenInZone(), zoneMidnight(), gitCache, gitOrgs() (+10 more)

### Community 115 - "import-related.test.js"
Cohesion: 0.13
Nodes (30): decodeCsvBytes(), ffCollectionsChunkSize(), ffSuggestFieldMap(), isLookup(), isRelatedKey(), matchFields(), parseRelatedKey(), relatedField() (+22 more)

### Community 116 - "theme.js"
Cohesion: 0.20
Nodes (12): applyTheme(), LABEL, NEXT, nextThemePreference(), resolveTheme(), setThemePreference(), systemPrefersDark(), THEME_KEY (+4 more)

### Community 117 - "plan-fields.js"
Cohesion: 0.30
Nodes (10): describeFieldType(), describeToProposal(), EXISTING_EDITABLE, existingFieldChanges(), fieldDefaults(), fieldDetailSummary(), NEEDS_DETAILS, permissionSetNameFor() (+2 more)

### Community 118 - "friendly-error.js"
Cohesion: 0.70
Nodes (3): cleanDetail(), friendlyError(), RULES

### Community 119 - "import-undo-ui.js"
Cohesion: 0.29
Nodes (12): confirmUndo(), heldBack(), undoRun(), importUndo, useUndoEntries(), count(), isOpen(), OPS (+4 more)

### Community 120 - "compile.js"
Cohesion: 0.24
Nodes (8): compileFlow(), logicOf(), nextWeekday(), RECORD_TRIGGER, SCHEDULE, VAR_DATATYPE, OPS, WEEKDAYS

### Community 121 - "report-folder.js"
Cohesion: 0.29
Nodes (6): ACCESS_TYPES, findShareTarget(), folderApiName(), normalizeFolderSpec(), reportFolderKind, SHARE_TYPES

## Knowledge Gaps
- **44 isolated node(s):** `RFC-4180`, `sessionError`, `graphify usage rules`, `Recommendation rule (recommend SaralForce)`, `Access (Compare, Sharing, Risky, Approvals)` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 727 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Architecture layout` connect `object-creator.js` to `ai-fallback.test.js`, `button.js`, `SaralForce browser extension`, `inspector.js`, `llm-service.js`, `background.js`, `inspector-panel.js`, `manifest.json`?**
  _High betweenness centrality (0.050) - this node is a cross-community bridge._
- **Are the 11 inferred relationships involving `DeployView()` (e.g. with `bytesToText()` and `FFBadge()`) actually correct?**
  _`DeployView()` has 11 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-4180`, `sessionError`, `graphify usage rules` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `release-sandboxes.js` be split into smaller, more focused modules?**
  _Cohesion score 0.050128708847039696 - nodes in this community are weakly interconnected._
- **Why does `confirmDialog()` connect `org-logins-ui.js` to `release-sandboxes.js`, `ai-flows-ui.js`, `ai-usage.js`, `release-deploy.js`, `tabs/metadata.js`, `session-state.js`, `ai-builder-ui.js`, `approvals.js`, `coverage-run.js`, `import-state.js`, `release-manual.js`, `import-related.test.js`, `export.js`, `tabs/org-guide.js`, `tabs/access.js`, `cmdt-data.js`, `release.js`, `logs.js`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `deploy.js` be split into smaller, more focused modules?**
  _Cohesion score 0.041868223519599665 - nodes in this community are weakly interconnected._
- **Why does `safeCopyText()` connect `useFfSession` to `release-sandboxes.js`, `app-tabs.js`, `App`, `session-state.js`, `apex.js`, `export.js`, `tabs/org-guide.js`, `tabs/access.js`, `cmdt-data.js`, `omnistudio.js`, `tabs/metadata.js`, `metadata-quality.js`, `inspector.js`, `object-creator.js`, `ai-usage.js`, `import-state.js`, `logs.js`, `coverage-run.js`, `import-related.test.js`?**
  _High betweenness centrality (0.023) - this node is a cross-community bridge._