"""Bounded diagnostic vocabulary and projection for existing native Save commands.

This describes errors; it grants no operation, publication, or retry authority.
"""
import errno
import json
import dis
import functools
import traceback
import re
import sys
import subprocess
import types

# Producer-selected identifiers. Exception text is never a lookup key.
REASONS = {'filemode_unsupported': ('New executable mode cannot be staged under core.filemode=false.', 'Qualify Git core.filemode support or choose a supported file mode before reviewing Save.'),

 'source_changed': ('The reviewed Git source changed.', 'Resolve any required Inspect or recovery first, then use [Refresh Git Source] and review your preserved choices again.'),
 'source_unavailable': ('The Git source is unavailable.', 'Check Git connectivity, then Refresh Git Source.'),
 'prepared_missing': ('A prepared Git source is required.', 'Refresh Git Source before reviewing selection changes.'),
 'subject_invalid': ('The Git Commit Title is not a valid single bounded line.', 'Use one line of at most 240 UTF-8 bytes for the Git Commit Title.'),
 'parent_ack_required': ('Required parent or tracking properties have not been acknowledged.', 'Review and acknowledge the required properties in the final confirmation.'),
 'git_request_invalid': ('Native Git command framing was refused.', 'Reload the App and report the diagnostic reference if a fresh review is refused.'),
 'proposal_invalid': ('The complete selection proposal is invalid.', 'Reload the App and review the preserved selection again.'),
 'scope_invalid': ('The tracking selection is invalid.', 'Correct the selected file or folder paths and review again.'),
 'scope_path_missing': ('An included tracking rule is absent from Home Assistant and has no eligible Git file.', 'Remove that inclusion or restore an eligible file; recursive folders require an eligible Git file within the folder.'),
 'scope_path_kind': ('An exact file tracking rule points to a directory.', 'Use a folder tracking rule or choose an eligible regular file.'),
 'scope_root_unsupported': ('The aggregate App configuration root is not a supported tracking rule.', 'Select individual App configuration folders under addon_configs instead.'),
 'scope_changed': ('The confirmed tracking baseline changed.', 'Reload the App to read the current tracking baseline, then reselect and review your pending choices.'),
 'key_changed': ('The selected Encryption Key changed.', 'Reload the App to read the current key baseline, then reselect and review your pending choices.'),
 'key_required': ('A required encryption or recovery key is unavailable.', 'Import the required recovery key or select an eligible Encryption Key.'),
 'key_invalid': ('The encryption identity or recipient is unsupported.', 'Import a supported native key and select it again.'),
 'authority_changed': ('Administrator encryption authorization expired or changed.', 'Reopen the App through administrator ingress and review again.'),
 'subset_invalid': ('An encryption choice is outside the proposed Track selection.', 'Select Track for that eligible file, or clear its Encrypt choice.'),
 'warning_required': ('Explicit plaintext WARNING acknowledgement is required.', 'Acknowledge the plaintext WARNING for the selected file, then review again.'),
 'batch_incomplete': ('The complete encryption batch no longer matches the baseline.', 'Reload current status and review the complete preserved selection.'),
 'budget_exceeded': ('The selection or file exceeds a configured processing budget.', 'Use fewer files or a smaller file and review again.'),
 'path_unsafe': ('The file path is outside the qualified safe scope.', 'Choose an eligible regular file inside the managed paths.'),
 'file_missing': ('A selected new file is missing.', 'Restore the selected live file or remove that choice and review again.'),
 'file_kind': ('A selected input is not a qualified regular file.', 'Choose a regular file and refresh the tree.'),
 'input_changed': ('A reviewed file or parent changed.', 'Refresh the tree and review the preserved selection again.'),
 'text_invalid': ('A selected file is outside the lossless native text capability.', 'Correct the file encoding or use the supported whole-file workflow.'),
 'syntax_invalid': ('A selected file has invalid JSON or YAML syntax.', 'Correct the indicated syntax position and review again.'),
 'policy_invalid': ('Encryption or ignore policy is malformed or unsafe.', 'Repair the policy and Refresh Git Source before reviewing again.'),
 'policy_changed': ('The reviewed ignore or encryption policy changed.', 'Refresh Git Source and review the preserved selection again.'),
 'policy_unreadable': ('The current ignore policy could not be read.', 'Restore policy access and Refresh Git Source.'),
 'key_store_invalid': ('The private key catalog or storage is unsafe or changed.', 'Restore private key storage permissions and reload key status.'),
 'provider_failed': ('The encryption provider could not complete the operation.', 'Check that the required recovery key and complete file are available.'),
 'provider_timeout': ('The encryption provider exceeded its time budget.', 'Use a smaller selection and check provider availability.'),
 'provider_unavailable': ('The pinned encryption provider is unavailable.', 'Restore the configured provider and reload key status.'),
 'git_failed': ('A native Git command failed.', 'Check Git connectivity and access; inspect publication before retrying any issued operation.'),
 'git_timeout': ('A native Git operation timed out.', 'Check Git connectivity and inspect any issued publication.'),
 'io_permission': ('A required file operation was denied.', 'Restore the required access permissions and review again.'),
 'io_failed': ('A required file operation failed.', 'Check storage availability and access, then review again.'),
 'review_expired': ('The publication review expired.', 'Review the complete preserved selection again.'),
 'review_changed': ('The reviewed input no longer matches the frozen review.', 'Review the complete preserved selection again.'),
 'index_changed': ('The owned Git index differs from the reviewed state.', 'Inspect Save publication; preserve unrelated staging.'),
 'permissions_changed': ('Required parent or permission metadata changed.', 'Review the file and required parent properties again.'),
 'route_changed': ('The configured publication route changed.', 'Restore or refresh the Git configuration and review again.'),
 'lease_rejected': ('Git rejected the stale remote lease before updating the branch.', 'Refresh Git Source and review again after recovery completes.'),
 'finalization_conflict': ('Published controls could not be finalized against the current local state.', 'Use [Inspect Save publication]; preserve the current local selection.'),
 'operation_changed': ('The owned Save operation or its recovery evidence changed.', 'Use the current operation recovery controls; do not replay publication.'),
 'publication_unconfirmed': ('The publication response could not be reconciled.', 'Use [Inspect Save publication]; do not retry publication.'),
 'request_invalid': ('The command envelope or review arguments are invalid.', 'Reload the App and submit a fresh review.'),
 'action_refused': ('The action did not meet its required conditions.', 'Check the current action status and its required acknowledgements before trying again.'),
 'diagnostic_invalid': ('Stored diagnostic metadata could not be validated.', 'Reload the App and report the diagnostic reference; inspect publication before retrying.'),
 'unexpected_error': ('An unexpected application failure interrupted this operation.', 'Keep the local draft and report the diagnostic reference and trusted context.'),
}
ELIGIBILITY = {
 'ignored': ('Ignored by Git exclude policy', 'Change the applicable ignore rule or remove this new file choice.'),
 'policy_changed': REASONS['policy_changed'], 'policy_missing': ('Ignore policy is missing.', 'Restore policy and Refresh Git Source.'),
 'unsafe': REASONS['path_unsafe'], 'kind': REASONS['file_kind'], 'unavailable': REASONS['source_unavailable'],
 'source_changed': REASONS['source_changed'], 'budget': REASONS['budget_exceeded'],
 'malformed': REASONS['policy_invalid'], 'policy_race': REASONS['policy_changed'],
 'policy_unreadable': REASONS['policy_unreadable'], 'git_failed': REASONS['git_failed'],
}
STAGES = frozenset(('request_validation','source_validation','proposal_validation','scope_validation','key_validation','path_validation','admission','policy_inspection','snapshot','transform','syntax','permissions','review_ready','review_validation','staging_objects','child_commit','remote_lease','issue_push','reconcile_publication','finalize_controls','inspect_recovery','snapshot_validation'))
ALIASES = {'start':'request_validation','validate':'source_validation','ready':'review_ready','staging':'staging_objects','committed':'child_commit','pushing':'remote_lease','issued':'issue_push','published':'reconcile_publication'}
MODULES = ('native_save','native_encryption','native_git','native_workflow','native_candidate','native_metadata','native_paths','native_scope','web','encryption_web','action_logging','app_context','jobs','state','direct_access','direct_auth','server','disk_usage','docker_api','docker_capability','registry_cleanup','registry_diff','retained_cleanup','native_apply','native_preview','native_history','native_source','native_auth')


import i18n as _catalog
CATALOG_CODES={('catalog_'+key.replace('.','_')):key for key in _catalog.EN_TEXT if key.startswith('error.')}
for _code,_key in CATALOG_CODES.items():REASONS[_code]=('A documented action precondition was refused.','Check the required action conditions and review again.')
CATALOG_CODES=types.MappingProxyType(CATALOG_CODES)
CATALOG_FIELDS={
 'registry':frozenset(('core.device_registry','core.entity_registry','core.area_registry')),
 'path':frozenset(('data.devices','data.entities','data.areas','data.deleted_devices','data.deleted_entities','data')),
 'entries':frozenset(('deleted devices','deleted entities','deleted devices and entities','devices','entities','deleted devices/entities')),
}
REASONS['backup_required']=('No fresh system backup is available.','Create a fresh system backup or use the existing explicit reviewed acknowledgement when available.')
REASONS['docker_unavailable']=('The Docker service or its response is unavailable.','Check Docker capability and use the existing resolution controls for any issued prune.')
REASONS['operation_timeout']=('The operation exceeded its configured time budget.','Check runtime availability and review the current action outcome before retrying.')


def catalog_fields(value):
    if type(value) is not dict:return {}
    result={}
    for key,allowed in CATALOG_FIELDS.items():
        item=value.get(key)
        if type(item) is str and item in allowed:result[key]=item
    for key in ('count','hours','seconds'):
        item=value.get(key)
        if type(item) in (int,float) and 0<=item<=1000000000:result[key]=item
    return result


REASONS['external_command_failed']=('A required external diagnostic command returned failure.','Check the component availability and the bounded return code; no child output was recorded.')

# Fixed producer annotations; never selected by exception text.
REASONS.update({'apply_a_consumed_host_reboot_may_still_execute_verify_requires_a_positively_new_host_boot': ('A consumed host reboot '
                                                                                               'may still execute; '
                                                                                               'Verify requires a '
                                                                                               'positively new host '
                                                                                               'boot',
                                                                                               'Review the stated '
                                                                                               'condition and prepare '
                                                                                               'a fresh review; '
                                                                                               'preserve any existing '
                                                                                               'recovery fence.'),
 'apply_a_core_lifecycle_job_is_in_flight_or_unknown_storage_effects_are_fenced': ('A Core lifecycle job is in flight '
                                                                                   'or unknown; storage effects are '
                                                                                   'fenced',
                                                                                   'Review the stated condition and '
                                                                                   'prepare a fresh review; preserve '
                                                                                   'any existing recovery fence.'),
 'apply_a_core_lifecycle_job_is_in_flight_or_unknown_storage_recovery_remains_fenced': ('A Core lifecycle job is in '
                                                                                        'flight or unknown; storage '
                                                                                        'recovery remains fenced',
                                                                                        'Review the stated condition '
                                                                                        'and prepare a fresh review; '
                                                                                        'preserve any existing '
                                                                                        'recovery fence.'),
 'apply_a_core_lifecycle_job_is_in_flight_retain_recovery': ('A Core lifecycle job is in flight; retain recovery',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_a_core_lifecycle_job_is_positively_in_flight_retain_recovery': ('A Core lifecycle job is positively in flight; '
                                                                        'retain recovery',
                                                                        'Review the stated condition and prepare a '
                                                                        'fresh review; preserve any existing recovery '
                                                                        'fence.'),
 'apply_actual_storage_outputs_differ_from_reviewed_git_candidate': ('Actual .storage outputs differ from reviewed Git '
                                                                     'candidate',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'apply_ambiguous_storage_snapshot_publication_preserve_recovery': ('Ambiguous storage snapshot publication; preserve '
                                                                    'recovery',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_ambiguous_unqualified_ha_policy_mapping_apply_disabled': ('Ambiguous/unqualified HA policy mapping; Apply '
                                                                  'disabled',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'apply_app_apply_currently_requires_a_bounded_utf_8_text_file': ('App Apply currently requires a bounded UTF-8 text '
                                                                  'file',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'apply_app_apply_currently_requires_a_text_file': ('App Apply currently requires a text file',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'apply_app_apply_requires_one_existing_file_and_existing_parents': ('App Apply requires one existing file and '
                                                                     'existing parents',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'apply_app_authority_changed_before_stop': ('App authority changed before Stop',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_app_authority_changed_during_observation': ('App authority changed during observation',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'apply_app_binding_changed_before_stop': ('App binding changed before Stop',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'apply_app_lifecycle_cannot_be_left_as_is': ('App lifecycle cannot be left as is',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_app_lifecycle_outcome_unknown_no_automatic_retry': ('App lifecycle outcome unknown; no automatic retry',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_app_lifecycle_request_already_consumed': ('App lifecycle request already consumed',
                                                  'Review the stated condition and prepare a fresh review; preserve '
                                                  'any existing recovery fence.'),
 'apply_app_lifecycle_requires_explicit_stopped_app_recovery': ('App lifecycle requires explicit stopped App recovery',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_app_lifecycle_returned_an_error_retain_recovery': ('App lifecycle returned an error; retain recovery',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_app_output_differs_from_the_exact_reviewed_source_preserve_recovery': ('App output differs from the exact '
                                                                               'reviewed source; preserve recovery',
                                                                               'Review the stated condition and '
                                                                               'prepare a fresh review; preserve any '
                                                                               'existing recovery fence.'),
 'apply_app_review_input_changed': ('App Review input changed',
                                    'Review the stated condition and prepare a fresh review; preserve any existing '
                                    'recovery fence.'),
 'apply_app_rollback_readback_changed': ('App rollback readback changed',
                                         'Review the stated condition and prepare a fresh review; preserve any '
                                         'existing recovery fence.'),
 'apply_app_selected_file_changed_new_review_required': ('App selected file changed; new Review required',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'apply_app_source_must_be_text': ('App source must be text',
                                   'Review the stated condition and prepare a fresh review; preserve any existing '
                                   'recovery fence.'),
 'apply_app_source_must_be_utf_8_text': ('App source must be UTF-8 text',
                                         'Review the stated condition and prepare a fresh review; preserve any '
                                         'existing recovery fence.'),
 'apply_app_start_outcome_remains_unknown_no_rollback': ('App Start outcome remains unknown; no rollback',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'apply_app_stop_outcome_is_not_settled_preserve_recovery': ('App Stop outcome is not settled; preserve recovery',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_apply_aggregate_raw_snapshot_limit_exceeded': ('Apply aggregate raw snapshot limit exceeded',
                                                       'Review the stated condition and prepare a fresh review; '
                                                       'preserve any existing recovery fence.'),
 'apply_apply_authority_changed_during_final_core_observation': ('Apply authority changed during final Core '
                                                                 'observation',
                                                                 'Review the stated condition and prepare a fresh '
                                                                 'review; preserve any existing recovery fence.'),
 'apply_apply_authority_changed_during_final_lifecycle_guard': ('Apply authority changed during final lifecycle guard',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_apply_authority_changed_during_final_local_readback': ('Apply authority changed during final local readback',
                                                               'Review the stated condition and prepare a fresh '
                                                               'review; preserve any existing recovery fence.'),
 'apply_apply_backup_policy_changed_new_review_required': ('Apply backup policy changed; new review required',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_apply_binding_changed_during_recovery_ref_wait': ('Apply binding changed during recovery-ref wait',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_apply_binding_source_scope_index_generation_changed_during_review': ('Apply '
                                                                             'binding/source/scope/index/generation '
                                                                             'changed during review',
                                                                             'Review the stated condition and prepare '
                                                                             'a fresh review; preserve any existing '
                                                                             'recovery fence.'),
 'apply_apply_currently_requires_bounded_nonlinked_regular_files': ('Apply currently requires bounded nonlinked '
                                                                    'regular files',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_apply_dispatch_phase_changed': ('Apply dispatch phase changed',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'apply_apply_existence_precondition_changed': ('Apply existence precondition changed',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'apply_apply_input_changed_while_observed': ('Apply input changed while observed',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_apply_mount_binding_changed_retain_recovery_evidence': ('Apply mount binding changed; retain recovery evidence',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_apply_mounts_changed_after_source_check': ('Apply mounts changed after source check',
                                                   'Review the stated condition and prepare a fresh review; preserve '
                                                   'any existing recovery fence.'),
 'apply_apply_owner_changed_after_final_selected_readback': ('Apply owner changed after final selected readback',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_apply_phase_changed_at_lifecycle_boundary': ('Apply phase changed at lifecycle boundary',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_apply_phase_evidence_changed_obsolete_worker_refused': ('Apply phase/evidence changed; obsolete worker refused',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_apply_raw_file_limit_exceeded': ('Apply raw file limit exceeded',
                                         'Review the stated condition and prepare a fresh review; preserve any '
                                         'existing recovery fence.'),
 'apply_apply_recovery_phase_changed': ('Apply recovery phase changed',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'apply_apply_review_expired': ('Apply review expired',
                                'Review the stated condition and prepare a fresh review; preserve any existing '
                                'recovery fence.'),
 'apply_apply_review_generation_changed': ('Apply review generation changed',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'apply_apply_selection_no_longer_eligible': ('Apply selection no longer eligible',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_apply_service_policy_changed': ('Apply service policy changed',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'apply_apply_source_changed_during_review': ('Apply source changed during review',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_apply_source_scope_index_changed_retain_recovery_evidence': ('Apply source/scope/index changed; retain '
                                                                     'recovery evidence',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'apply_apply_target_byte_budget_exceeded': ('Apply target byte budget exceeded',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_apply_worker_version_changed_old_authority_expired': ('Apply worker version changed; old authority expired',
                                                              'Review the stated condition and prepare a fresh review; '
                                                              'preserve any existing recovery fence.'),
 'apply_approved_attribute_oldvalues_changed': ('Approved attribute oldvalues changed',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'apply_approved_metadata_changed_during_validation': ('Approved metadata changed during validation',
                                                       'Review the stated condition and prepare a fresh review; '
                                                       'preserve any existing recovery fence.'),
 'apply_approved_parent_metadata_changed_during_validation': ('Approved parent metadata changed during validation',
                                                              'Review the stated condition and prepare a fresh review; '
                                                              'preserve any existing recovery fence.'),
 'apply_approved_parent_oldvalues_changed': ('Approved parent oldvalues changed',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_candidate_live_target_changed_reload_file_and_review_again': ('Candidate live target changed; Reload File and '
                                                                      'review again',
                                                                      'Review the stated condition and prepare a fresh '
                                                                      'review; preserve any existing recovery fence.'),
 'apply_candidate_readback_differs_from_exact_reviewed_result_recovery_retained': ('Candidate readback differs from '
                                                                                   'exact reviewed Result; recovery '
                                                                                   'retained',
                                                                                   'Review the stated condition and '
                                                                                   'prepare a fresh review; preserve '
                                                                                   'any existing recovery fence.'),
 'apply_changes_are_not_eligible_for_manual_confirmation': ('Changes are not eligible for manual confirmation',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_choose_a_bounded_nonempty_file_or_directory_set': ('Choose a bounded nonempty file or directory set',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_confirm_stop_core_before_roll_back_after_a_start_attempt': ('Confirm Stop Core before Roll Back after a Start '
                                                                    'attempt',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_core_disposition_changed_after_rollback_retain_recovery': ('Core disposition changed after rollback; retain '
                                                                   'recovery',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_core_disposition_changed_at_final_lifecycle_boundary_recovery_retained': ('Core disposition changed at final '
                                                                                  'lifecycle boundary; recovery '
                                                                                  'retained',
                                                                                  'Review the stated condition and '
                                                                                  'prepare a fresh review; preserve '
                                                                                  'any existing recovery fence.'),
 'apply_core_disposition_changed_at_lifecycle_boundary_recovery_retained': ('Core disposition changed at lifecycle '
                                                                            'boundary; recovery retained',
                                                                            'Review the stated condition and prepare a '
                                                                            'fresh review; preserve any existing '
                                                                            'recovery fence.'),
 'apply_core_disposition_changed_before_rollback': ('Core disposition changed before rollback',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'apply_core_disposition_changed_before_rollback_completion': ('Core disposition changed before rollback completion',
                                                               'Review the stated condition and prepare a fresh '
                                                               'review; preserve any existing recovery fence.'),
 'apply_core_disposition_changed_during_rollback_no_lifecycle_compensation_is_attempted': ('Core disposition changed '
                                                                                           'during rollback; no '
                                                                                           'lifecycle compensation is '
                                                                                           'attempted',
                                                                                           'Review the stated '
                                                                                           'condition and prepare a '
                                                                                           'fresh review; preserve any '
                                                                                           'existing recovery fence.'),
 'apply_core_disposition_is_unknown': ('Core disposition is unknown',
                                       'Review the stated condition and prepare a fresh review; preserve any existing '
                                       'recovery fence.'),
 'apply_core_disposition_is_unknown_no_write_closure_withheld': ('Core disposition is unknown; no-write closure '
                                                                 'withheld',
                                                                 'Review the stated condition and prepare a fresh '
                                                                 'review; preserve any existing recovery fence.'),
 'apply_core_disposition_unknown_rollback_withheld_before_file_effects': ('Core disposition unknown; rollback withheld '
                                                                          'before file effects',
                                                                          'Review the stated condition and prepare a '
                                                                          'fresh review; preserve any existing '
                                                                          'recovery fence.'),
 'apply_core_is_ready_host_reboot_is_unavailable': ('Core is ready; host reboot is unavailable',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'apply_core_must_be_positively_ready_before_reviewed_restart_apply': ('Core must be positively ready before reviewed '
                                                                       'restart Apply',
                                                                       'Review the stated condition and prepare a '
                                                                       'fresh review; preserve any existing recovery '
                                                                       'fence.'),
 'apply_core_must_be_running_to_verify_current_configuration': ('Core must be RUNNING to verify current configuration',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_core_readiness_changed_after_validation_restart_not_sent': ('Core readiness changed after validation; restart '
                                                                    'not sent',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_core_readiness_changed_during_verify_apply': ('Core readiness changed during Verify Apply',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'apply_core_restart_is_qualified_only_for_ordinary_reviewed_yaml_apply': ('Core restart is qualified only for '
                                                                           'ordinary reviewed YAML Apply',
                                                                           'Review the stated condition and prepare a '
                                                                           'fresh review; preserve any existing '
                                                                           'recovery fence.'),
 'apply_core_restart_rollback_remains_unqualified_and_disabled': ('Core-restart rollback remains unqualified and '
                                                                  'disabled',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'apply_core_stop_app_service_apply_is_unqualified_and_disabled': ('Core-stop/App-service Apply is unqualified and '
                                                                   'disabled',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_current_apply_operation_required_for_relevant_logs': ('Current Apply operation required for relevant logs',
                                                              'Review the stated condition and prepare a fresh review; '
                                                              'preserve any existing recovery fence.'),
 'apply_default_ha_policy_mapping_differs_from_actual_native_root': ('Default HA policy mapping differs from actual '
                                                                     'native root',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'apply_directory_apply_cannot_mix_lifecycle_policies': ('Directory Apply cannot mix lifecycle policies',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'apply_directory_changed_during_apply_review': ('Directory changed during Apply Review',
                                                 'Review the stated condition and prepare a fresh review; preserve any '
                                                 'existing recovery fence.'),
 'apply_encrypted_apply_authority_changed_review_again': ('Encrypted Apply authority changed; review again',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_encrypted_effect_authority_changed_review_again': ('Encrypted effect authority changed; review again',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_exact_existing_storage_rollback_target_required': ('Exact existing storage rollback target required',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_exact_file_mode_is_unsupported_by_this_filesystem_runtime': ('Exact file mode is unsupported by this '
                                                                     'filesystem/runtime',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'apply_exact_parent_mode_is_unsupported_by_this_filesystem_runtime': ('Exact parent mode is unsupported by this '
                                                                       'filesystem/runtime',
                                                                       'Review the stated condition and prepare a '
                                                                       'fresh review; preserve any existing recovery '
                                                                       'fence.'),
 'apply_exact_private_app_rollback_metadata_unsupported': ('Exact private App rollback metadata unsupported',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_exact_private_raw_metadata_is_unsupported': ('Exact private raw metadata is unsupported',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_exact_restore_parent_postcondition_failed': ('Exact Restore parent postcondition failed',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_exact_restore_postcondition_failed': ('Exact Restore postcondition failed',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_exact_stopped_roll_back_receipt_required_for_start_core': ('Exact stopped Roll Back receipt required for Start '
                                                                   'Core',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_explicit_confirmation_that_changes_were_checked_is_required': ('Explicit confirmation that changes were '
                                                                       'checked is required',
                                                                       'Review the stated condition and prepare a '
                                                                       'fresh review; preserve any existing recovery '
                                                                       'fence.'),
 'apply_explicit_host_reboot_confirmation_required': ('Explicit host reboot confirmation required',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'apply_explicit_storage_lifecycle_confirmation_required': ('Explicit storage lifecycle confirmation required',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_fresh_backup_unavailable_explicit_new_review_backup_acknowledgement_required': ('Fresh backup unavailable; '
                                                                                        'explicit new review/backup '
                                                                                        'acknowledgement required',
                                                                                        'Review the stated condition '
                                                                                        'and prepare a fresh review; '
                                                                                        'preserve any existing '
                                                                                        'recovery fence.'),
 'apply_git_candidate_byte_budget_exceeded': ('Git candidate byte budget exceeded',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_git_patch_paths_differ_from_exact_selected_paths': ('Git patch paths differ from exact selected paths',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_ha_policy_mapping_changed': ('HA policy mapping changed',
                                     'Review the stated condition and prepare a fresh review; preserve any existing '
                                     'recovery fence.'),
 'apply_historical_storage_recovery_requires_the_exact_legacy_target': ('Historical storage recovery requires the '
                                                                        'exact legacy target',
                                                                        'Review the stated condition and prepare a '
                                                                        'fresh review; preserve any existing recovery '
                                                                        'fence.'),
 'apply_host_boot_changed_at_lifecycle_boundary': ('Host boot changed at lifecycle boundary',
                                                   'Review the stated condition and prepare a fresh review; preserve '
                                                   'any existing recovery fence.'),
 'apply_host_boot_changed_before_restart_dispatch': ('Host boot changed before restart dispatch',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_host_boot_changed_before_stop': ('Host boot changed before Stop',
                                         'Review the stated condition and prepare a fresh review; preserve any '
                                         'existing recovery fence.'),
 'apply_host_boot_identity_required_for_storage_lifecycle': ('Host boot identity required for storage lifecycle',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_host_boot_identity_unavailable_restart_not_sent': ('Host boot identity unavailable; restart not sent',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_host_boot_unavailable_or_changed_do_not_dispatch_another_reboot': ('Host boot unavailable or changed; do not '
                                                                           'dispatch another reboot',
                                                                           'Review the stated condition and prepare a '
                                                                           'fresh review; preserve any existing '
                                                                           'recovery fence.'),
 'apply_host_reboot_attempt_is_already_consumed': ('Host reboot attempt is already consumed',
                                                   'Review the stated condition and prepare a fresh review; preserve '
                                                   'any existing recovery fence.'),
 'apply_host_reboot_attempt_is_already_consumed_never_replay': ('Host reboot attempt is already consumed; never replay',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_host_reboot_capability_unavailable': ('Host reboot capability unavailable',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_installed_prepared_storage_output_changed': ('Installed prepared storage output changed',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_installed_raw_file_changed_before_attributes': ('Installed raw file changed before attributes',
                                                        'Review the stated condition and prepare a fresh review; '
                                                        'preserve any existing recovery fence.'),
 'apply_insufficient_blocks_inodes_for_apply_and_recovery': ('Insufficient blocks/inodes for Apply and recovery',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_invalid_bounded_git_candidate_output': ('Invalid bounded Git candidate output',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'apply_invalid_git_candidate_scratch': ('Invalid Git candidate scratch',
                                         'Review the stated condition and prepare a fresh review; preserve any '
                                         'existing recovery fence.'),
 'apply_invalid_storage_anchor_owner': ('Invalid storage anchor owner',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'apply_known_selected_file_output_changed_after_directory_write': ('Known selected-file output changed after '
                                                                    'directory write',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_known_selected_file_output_changed_before_directory_write': ('Known selected-file output changed before '
                                                                     'directory write',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'apply_lifecycle_confirmation_changed_reopen_the_current_action': ('Lifecycle confirmation changed; reopen the '
                                                                    'current action',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_lifecycle_owner_changed_before_recording_returned_response': ('Lifecycle owner changed before recording '
                                                                      'returned response',
                                                                      'Review the stated condition and prepare a fresh '
                                                                      'review; preserve any existing recovery fence.'),
 'apply_live_target_changed_after_wait_preserve_unknown_bytes_identity': ('Live target changed after wait; preserve '
                                                                          'unknown bytes/identity',
                                                                          'Review the stated condition and prepare a '
                                                                          'fresh review; preserve any existing '
                                                                          'recovery fence.'),
 'apply_malformed_git_patch_path_evidence': ('Malformed Git patch path evidence',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_manual_confirmation_evidence_changed_snapshot_retained': ('Manual confirmation evidence changed; Snapshot '
                                                                  'retained',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'apply_native_mounts_differ_from_actual_app_targets_apply_unavailable': ('Native mounts differ from actual App '
                                                                          'targets; Apply unavailable',
                                                                          'Review the stated condition and prepare a '
                                                                          'fresh review; preserve any existing '
                                                                          'recovery fence.'),
 'apply_no_fresh_stop_core_recovery_attempt_is_available': ('No fresh Stop Core recovery attempt is available',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_no_proven_apply_recovery_resource_keep_fence': ('No proven Apply recovery resource; keep fence',
                                                        'Review the stated condition and prepare a fresh review; '
                                                        'preserve any existing recovery fence.'),
 'apply_open_the_protected_recovery_browser_before_storage_apply': ('Open the protected recovery browser before '
                                                                    'storage Apply',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_operation_changed_while_reading_logs_stale_reply_discarded': ('Operation changed while reading logs; stale '
                                                                      'reply discarded',
                                                                      'Review the stated condition and prepare a fresh '
                                                                      'review; preserve any existing recovery fence.'),
 'apply_operation_interval_timezone_unavailable': ('Operation interval timezone unavailable',
                                                   'Review the stated condition and prepare a fresh review; preserve '
                                                   'any existing recovery fence.'),
 'apply_operation_interval_unavailable_historical_logs_withheld': ('Operation interval unavailable; historical logs '
                                                                   'withheld',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_operation_scoped_whole_storage_recovery_required': ('Operation-scoped whole-storage recovery required',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_original_five_minute_deadline_not_elapsed_or_host_already_rebooted': ('Original five-minute deadline not '
                                                                              'elapsed or host already rebooted',
                                                                              'Review the stated condition and prepare '
                                                                              'a fresh review; preserve any existing '
                                                                              'recovery fence.'),
 'apply_owned_apply_parent_identity_changed': ('Owned Apply parent identity changed',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'apply_owned_recovery_source_ref_changed': ('Owned recovery/source ref changed',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_owned_storage_temporary_changed_snapshot_and_unknown_entry_retained': ('Owned storage temporary changed; '
                                                                               'Snapshot and unknown entry retained',
                                                                               'Review the stated condition and '
                                                                               'prepare a fresh review; preserve any '
                                                                               'existing recovery fence.'),
 'apply_owned_temporary_file_replaced_preserve_unknown_entry': ('Owned temporary file replaced; preserve unknown entry',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_parent_descriptor_identity_changed': ('Parent descriptor identity changed',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_parent_snapshot_readback_mismatch': ('Parent snapshot readback mismatch',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_parent_state_changed_after_wait_preserve_unknown_attributes_identity': ('Parent state changed after wait; '
                                                                                'preserve unknown attributes/identity',
                                                                                'Review the stated condition and '
                                                                                'prepare a fresh review; preserve any '
                                                                                'existing recovery fence.'),
 'apply_prepare_a_native_source_before_apply': ('Prepare a native source before Apply',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'apply_prepared_app_rollback_file_changed_preserve_recovery': ('Prepared App rollback file changed; preserve recovery',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'apply_prepared_historical_storage_output_changed_snapshot_and_unknown_entry_retained': ('Prepared historical storage '
                                                                                          'output changed; Snapshot '
                                                                                          'and unknown entry retained',
                                                                                          'Review the stated condition '
                                                                                          'and prepare a fresh review; '
                                                                                          'preserve any existing '
                                                                                          'recovery fence.'),
 'apply_preview_is_stale_run_a_fresh_preview': ('Preview is stale; run a fresh Preview.',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'apply_prewrite_snapshot_became_stale_after_wait': ('Prewrite snapshot became stale after wait',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_prewrite_snapshot_became_stale_before_applying': ('Prewrite snapshot became stale before applying',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_prewrite_snapshot_input_changed_recovery_retained': ('Prewrite snapshot input changed; recovery retained',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_private_raw_replacement_changed_preserve_unknown_entry': ('Private raw replacement changed; preserve unknown '
                                                                  'entry',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'apply_private_storage_capture_interrupted_before_ready_no_live_write_authorized_preserve_pa': ('Private storage '
                                                                                                 'capture interrupted '
                                                                                                 'before ready; no '
                                                                                                 'live write '
                                                                                                 'authorized. Preserve '
                                                                                                 'partial Snapshot for '
                                                                                                 'inspection',
                                                                                                 'Review the stated '
                                                                                                 'condition and '
                                                                                                 'prepare a fresh '
                                                                                                 'review; preserve any '
                                                                                                 'existing recovery '
                                                                                                 'fence.'),
 'apply_protected_recovery_channel_and_host_boot_required': ('Protected recovery channel and host boot required',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_protected_recovery_channel_changed': ('Protected recovery channel changed',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_raw_installed_file_readback_mismatch': ('Raw installed file readback mismatch',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'apply_reboot_owner_changed_before_recording_response': ('Reboot owner changed before recording response',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_recovery_manifest_changed': ('Recovery manifest changed',
                                     'Review the stated condition and prepare a fresh review; preserve any existing '
                                     'recovery fence.'),
 'apply_recovery_parent_manifest_changed': ('Recovery parent manifest changed',
                                            'Review the stated condition and prepare a fresh review; preserve any '
                                            'existing recovery fence.'),
 'apply_recovery_ref_binding_changed': ('Recovery ref binding changed',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'apply_recovery_ref_changed_keep_fence': ('Recovery ref changed; keep fence',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'apply_recovery_ref_ownership_unverified': ('Recovery ref ownership unverified',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_reliable_timestamps_unavailable_unrelated_historical_logs_withheld': ('Reliable timestamps unavailable; '
                                                                              'unrelated historical logs withheld',
                                                                              'Review the stated condition and prepare '
                                                                              'a fresh review; preserve any existing '
                                                                              'recovery fence.'),
 'apply_required_creation_file_parent_metadata_must_be_explicitly_approved': ('Required creation file/parent metadata '
                                                                              'must be explicitly approved',
                                                                              'Review the stated condition and prepare '
                                                                              'a fresh review; preserve any existing '
                                                                              'recovery fence.'),
 'apply_restart_may_still_execute_on_this_host_boot_retain_recovery_until_a_verified_new_boot': ('Restart may still '
                                                                                                 'execute on this host '
                                                                                                 'boot; retain '
                                                                                                 'recovery until a '
                                                                                                 'verified new boot',
                                                                                                 'Review the stated '
                                                                                                 'condition and '
                                                                                                 'prepare a fresh '
                                                                                                 'review; preserve any '
                                                                                                 'existing recovery '
                                                                                                 'fence.'),
 'apply_restore_selected_inputs_changed_after_wait_new_review_required': ('Restore selected inputs changed after wait; '
                                                                          'new review required',
                                                                          'Review the stated condition and prepare a '
                                                                          'fresh review; preserve any existing '
                                                                          'recovery fence.'),
 'apply_restored_storage_receipt_changed_start_refused': ('Restored storage receipt changed; Start refused',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_rollback_changed_at_final_disposition_boundary': ('Rollback changed at final disposition boundary',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_rollback_changed_before_terminal_publication': ('Rollback changed before terminal publication',
                                                        'Review the stated condition and prepare a fresh review; '
                                                        'preserve any existing recovery fence.'),
 'apply_rollback_output_changed_before_reload': ('Rollback output changed before reload',
                                                 'Review the stated condition and prepare a fresh review; preserve any '
                                                 'existing recovery fence.'),
 'apply_rollback_output_changed_during_validation_reload_retain_evidence': ('Rollback output changed during '
                                                                            'validation/reload; retain evidence',
                                                                            'Review the stated condition and prepare a '
                                                                            'fresh review; preserve any existing '
                                                                            'recovery fence.'),
 'apply_rollback_outputs_changed_after_final_observation': ('Rollback outputs changed after final observation',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_rollback_parent_changed_before_completion': ('Rollback parent changed before completion',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_rollback_parent_readback_mismatch': ('Rollback parent readback mismatch',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_same_source_creation_metadata_unavailable_apply_withheld': ('Same-source creation metadata unavailable; Apply '
                                                                    'withheld',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_same_source_required_parent_metadata_unavailable_apply_withheld': ('Same-source required parent metadata '
                                                                           'unavailable; Apply withheld',
                                                                           'Review the stated condition and prepare a '
                                                                           'fresh review; preserve any existing '
                                                                           'recovery fence.'),
 'apply_selected_descriptor_changed_during_raw_capture': ('Selected descriptor changed during raw capture',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'apply_selected_directory_oldvalues_identity_changed': ('Selected directory oldvalues/identity changed',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'apply_selected_input_changed_after_readiness_observation': ('Selected input changed after readiness observation',
                                                              'Review the stated condition and prepare a fresh review; '
                                                              'preserve any existing recovery fence.'),
 'apply_selected_output_or_parent_changed_after_validation_recovery_retained': ('Selected output or parent changed '
                                                                                'after validation; recovery retained',
                                                                                'Review the stated condition and '
                                                                                'prepare a fresh review; preserve any '
                                                                                'existing recovery fence.'),
 'apply_selected_prewrite_bytes_changed_after_applicability_wait': ('Selected prewrite bytes changed after '
                                                                    'applicability wait',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_snapshot_input_changed': ('Snapshot input changed',
                                  'Review the stated condition and prepare a fresh review; preserve any existing '
                                  'recovery fence.'),
 'apply_snapshot_manifest_readback_mismatch': ('Snapshot manifest readback mismatch',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'apply_snapshot_raw_blob_readback_mismatch': ('Snapshot raw blob readback mismatch',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'apply_source_policy_target_list_unavailable': ('Source policy target list unavailable',
                                                 'Review the stated condition and prepare a fresh review; preserve any '
                                                 'existing recovery fence.'),
 'apply_started_app_container_changed_during_verification': ('Started App container changed during verification',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_storage_anchor_changed_preserve_recovery': ('Storage anchor changed; preserve recovery',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'apply_storage_app_directory_apply_is_unqualified_and_disabled': ('Storage/App directory Apply is unqualified and '
                                                                   'disabled',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_storage_command_authority_changed': ('Storage command authority changed',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_storage_command_boot_or_recovery_channel_changed': ('Storage command boot or recovery channel changed',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_storage_lifecycle_authority_changed': ('Storage lifecycle authority changed',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'apply_storage_lifecycle_cannot_be_left_as_is': ('Storage lifecycle cannot be left as is',
                                                  'Review the stated condition and prepare a fresh review; preserve '
                                                  'any existing recovery fence.'),
 'apply_storage_lifecycle_cannot_use_yaml_verify_or_reboot_recovery': ('Storage lifecycle cannot use YAML Verify or '
                                                                       'reboot recovery',
                                                                       'Review the stated condition and prepare a '
                                                                       'fresh review; preserve any existing recovery '
                                                                       'fence.'),
 'apply_storage_lifecycle_changed_before_user_check_publication': ('Storage lifecycle changed before user-check '
                                                                   'publication',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_storage_lifecycle_may_still_execute_on_this_boot_recovery_remains_fenced': ('Storage lifecycle may still '
                                                                                    'execute on this boot; recovery '
                                                                                    'remains fenced',
                                                                                    'Review the stated condition and '
                                                                                    'prepare a fresh review; preserve '
                                                                                    'any existing recovery fence.'),
 'apply_storage_lifecycle_owner_changed': ('Storage lifecycle owner changed',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'apply_storage_lifecycle_request_is_already_consumed': ('Storage lifecycle request is already consumed',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'apply_storage_mount_ancestor_must_already_exist': ('Storage mount ancestor must already exist',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_storage_observation_owner_changed': ('Storage observation owner changed',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_storage_parent_changed_during_git_patch': ('Storage parent changed during Git patch',
                                                   'Review the stated condition and prepare a fresh review; preserve '
                                                   'any existing recovery fence.'),
 'apply_storage_recovery_authority_changed_during_final_local_tree_readback': ('Storage recovery authority changed '
                                                                               'during final local tree readback',
                                                                               'Review the stated condition and '
                                                                               'prepare a fresh review; preserve any '
                                                                               'existing recovery fence.'),
 'apply_storage_rollback_requires_a_durably_known_completed_stop': ('Storage rollback requires a durably known '
                                                                    'completed Stop',
                                                                    'Review the stated condition and prepare a fresh '
                                                                    'review; preserve any existing recovery fence.'),
 'apply_storage_rollback_requires_positively_stopped_core': ('Storage rollback requires positively stopped Core',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_storage_snapshot_authority_changed': ('Storage snapshot authority changed',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'apply_storage_source_must_be_a_regular_file_blob': ('Storage source must be a regular-file blob',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'apply_successful_start_and_core_readiness_required': ('Successful Start and Core readiness required',
                                                        'Review the stated condition and prepare a fresh review; '
                                                        'preserve any existing recovery fence.'),
 'apply_this_recovery_has_no_uncertain_core_restart_intent': ('This recovery has no uncertain Core restart intent',
                                                              'Review the stated condition and prepare a fresh review; '
                                                              'preserve any existing recovery fence.'),
 'apply_timestamped_relevant_supervisor_logs_unavailable': ('Timestamped relevant Supervisor logs unavailable',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'apply_uncertain_restart_cannot_be_left_as_is_use_verify_apply_or_guarded_roll_back': ('Uncertain restart cannot be '
                                                                                        'left as is; use Verify Apply '
                                                                                        'or guarded Roll Back',
                                                                                        'Review the stated condition '
                                                                                        'and prepare a fresh review; '
                                                                                        'preserve any existing '
                                                                                        'recovery fence.'),
 'apply_uncertain_storage_lifecycle_cannot_be_abandoned': ('Uncertain storage lifecycle cannot be abandoned',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'apply_unexpected_missing_storage_parent_after_git_patch': ('Unexpected missing storage parent after Git patch',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_unknown_changed_created_parent_attributes': ('Unknown changed created parent attributes',
                                                     'Review the stated condition and prepare a fresh review; preserve '
                                                     'any existing recovery fence.'),
 'apply_unknown_changed_output_identity_recovery_remains_fenced': ('Unknown changed output/identity; recovery remains '
                                                                   'fenced',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'apply_unknown_changed_parent_attributes': ('Unknown changed parent attributes',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'apply_unknown_child_in_operation_created_parent_preserve_it': ('Unknown child in operation-created parent; preserve '
                                                                 'it',
                                                                 'Review the stated condition and prepare a fresh '
                                                                 'review; preserve any existing recovery fence.'),
 'apply_unknown_created_parent_identity': ('Unknown created parent identity',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'apply_unknown_lifecycle_attempt_remains_fenced': ('Unknown lifecycle attempt remains fenced',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'apply_unknown_lifecycle_cannot_enter_manual_confirmation': ('Unknown lifecycle cannot enter manual confirmation',
                                                              'Review the stated condition and prepare a fresh review; '
                                                              'preserve any existing recovery fence.'),
 'apply_unknown_missing_parent': ('Unknown missing parent',
                                  'Review the stated condition and prepare a fresh review; preserve any existing '
                                  'recovery fence.'),
 'apply_unknown_replaced_parent': ('Unknown replaced parent',
                                   'Review the stated condition and prepare a fresh review; preserve any existing '
                                   'recovery fence.'),
 'apply_unowned_created_directory': ('Unowned created directory',
                                     'Review the stated condition and prepare a fresh review; preserve any existing '
                                     'recovery fence.'),
 'apply_unowned_new_parent_preserve_recovery_fence': ('Unowned new parent; preserve recovery fence',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'apply_unproven_recovery_ref_retained_no_adoption_or_cleanup': ('Unproven recovery ref retained; no adoption or '
                                                                 'cleanup',
                                                                 'Review the stated condition and prepare a fresh '
                                                                 'review; preserve any existing recovery fence.'),
 'apply_unproven_storage_snapshot_ref_retained_no_automatic_adoption': ('Unproven storage snapshot ref retained; no '
                                                                        'automatic adoption',
                                                                        'Review the stated condition and prepare a '
                                                                        'fresh review; preserve any existing recovery '
                                                                        'fence.'),
 'apply_unqualified_source_policy_object': ('Unqualified source policy object',
                                            'Review the stated condition and prepare a fresh review; preserve any '
                                            'existing recovery fence.'),
 'apply_unrecognized_directory_attribute_output_recovery_remains_fenced': ('Unrecognized directory attribute output; '
                                                                           'recovery remains fenced',
                                                                           'Review the stated condition and prepare a '
                                                                           'fresh review; preserve any existing '
                                                                           'recovery fence.'),
 'apply_unsafe_apply_target': ('Unsafe Apply target',
                               'Review the stated condition and prepare a fresh review; preserve any existing recovery '
                               'fence.'),
 'apply_unsafe_changed_attribute_descriptor': ('Unsafe/changed attribute descriptor',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'apply_unsafe_source_policy_path': ('Unsafe source policy path',
                                     'Review the stated condition and prepare a fresh review; preserve any existing '
                                     'recovery fence.'),
 'apply_unstarted_apply_binding_changed': ('Unstarted Apply binding changed',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'apply_unstarted_apply_binding_changed_during_inspection': ('Unstarted Apply binding changed during inspection',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'apply_whole_storage_rollback_changed_before_completion': ('Whole storage rollback changed before completion',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'candidate_absent_result_requires_an_absent_target_and_empty_bytes': ('Absent Result requires an absent target and '
                                                                       'empty bytes',
                                                                       'Review the stated condition and prepare a '
                                                                       'fresh review; preserve any existing recovery '
                                                                       'fence.'),
 'candidate_aggregate_candidate_byte_limit_exceeded': ('Aggregate candidate byte limit exceeded',
                                                       'Review the stated condition and prepare a fresh review; '
                                                       'preserve any existing recovery fence.'),
 'candidate_candidate_exceeds_text_limits': ('Candidate exceeds text limits',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'candidate_candidate_is_not_lossless_utf_8': ('Candidate is not lossless UTF-8',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'candidate_candidate_must_be_full_utf_8_text': ('Candidate must be full UTF-8 text',
                                                 'Review the stated condition and prepare a fresh review; preserve any '
                                                 'existing recovery fence.'),
 'candidate_candidate_preparation_timed_out_choose_fewer_files': ('Candidate preparation timed out; choose fewer files',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'candidate_candidate_snapshot_changed_reload_file': ('Candidate snapshot changed; Reload File',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'candidate_candidates_require_a_current_bounded_preview': ('Candidates require a current bounded Preview',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'candidate_cm6_is_unavailable_for_this_path_use_whole_file_review': ('CM6 is unavailable for this path; use '
                                                                      'whole-file review',
                                                                      'Review the stated condition and prepare a fresh '
                                                                      'review; preserve any existing recovery fence.'),
 'candidate_cm6_path_is_protected_or_outside_tracked_folders': ('CM6 path is protected or outside tracked folders',
                                                                'Review the stated condition and prepare a fresh '
                                                                'review; preserve any existing recovery fence.'),
 'candidate_cm6_requires_a_present_source_use_whole_file_review': ('CM6 requires a present source; use whole-file '
                                                                   'review',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'candidate_cm6_requires_an_existing_regular_git_file_use_whole_file_review': ('CM6 requires an existing regular Git '
                                                                               'file; use whole-file review',
                                                                               'Review the stated condition and '
                                                                               'prepare a fresh review; preserve any '
                                                                               'existing recovery fence.'),
 'candidate_cm6_requires_lossless_utf_8_use_whole_file_review': ('CM6 requires lossless UTF-8; use whole-file review',
                                                                 'Review the stated condition and prepare a fresh '
                                                                 'review; preserve any existing recovery fence.'),
 'candidate_exact_unique_selected_candidate_schema_required': ('Exact unique selected candidate schema required',
                                                               'Review the stated condition and prepare a fresh '
                                                               'review; preserve any existing recovery fence.'),
 'candidate_git_executable_mode_change_requires_whole_file_selection_cm6_text_result_cannot_repre': ('Git '
                                                                                                     'executable-mode '
                                                                                                     'change requires '
                                                                                                     'whole-file '
                                                                                                     'selection; CM6 '
                                                                                                     'text Result '
                                                                                                     'cannot represent '
                                                                                                     'it',
                                                                                                     'Review the '
                                                                                                     'stated condition '
                                                                                                     'and prepare a '
                                                                                                     'fresh review; '
                                                                                                     'preserve any '
                                                                                                     'existing '
                                                                                                     'recovery fence.'),
 'candidate_mixed_candidate_line_endings_are_unsupported': ('Mixed candidate line endings are unsupported',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'candidate_per_file_reload_proof_budget_exceeded_use_fewer_files': ('Per-file Reload proof budget exceeded; use fewer '
                                                                     'files',
                                                                     'Review the stated condition and prepare a fresh '
                                                                     'review; preserve any existing recovery fence.'),
 'candidate_preview_changed_during_reload_file': ('Preview changed during Reload File',
                                                  'Review the stated condition and prepare a fresh review; preserve '
                                                  'any existing recovery fence.'),
 'candidate_preview_is_stale_run_a_fresh_preview': ('Preview is stale; run a fresh Preview.',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'candidate_reload_file_is_unavailable_for_this_path_draft_preserved': ('Reload File is unavailable for this path; '
                                                                        'draft preserved',
                                                                        'Review the stated condition and prepare a '
                                                                        'fresh review; preserve any existing recovery '
                                                                        'fence.'),
 'candidate_the_current_preview_did_not_admit_this_file': ('The current Preview did not admit this file',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'candidate_the_original_preview_did_not_admit_this_file': ('The original Preview did not admit this file',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'file_size': ('File is too large',
               'Review the stated condition and prepare a fresh review; preserve any existing recovery fence.'),
 'history_bounded_history_offset_required': ('Bounded history offset required',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'history_choose_a_bounded_nonempty_file_set': ('Choose a bounded nonempty file set',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'history_commit_is_outside_prepared_source_history': ('Commit is outside prepared source history',
                                                       'Review the stated condition and prepare a fresh review; '
                                                       'preserve any existing recovery fence.'),
 'history_confirm_folder_selection_first': ('Confirm folder selection first',
                                            'Review the stated condition and prepare a fresh review; preserve any '
                                            'existing recovery fence.'),
 'history_core_restart_restore_remains_unqualified_and_disabled': ('Core-restart Restore remains unqualified and '
                                                                   'disabled',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'history_decrypted_historical_diff_exceeds_its_response_budget': ('Decrypted historical diff exceeds its response '
                                                                   'budget',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'history_exact_historical_commit_required': ('Exact historical commit required',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'history_exact_historical_file_metadata_unavailable': ('Exact historical file metadata unavailable',
                                                        'Review the stated condition and prepare a fresh review; '
                                                        'preserve any existing recovery fence.'),
 'history_exact_historical_required_parent_metadata_unavailable': ('Exact historical required parent metadata '
                                                                   'unavailable',
                                                                   'Review the stated condition and prepare a fresh '
                                                                   'review; preserve any existing recovery fence.'),
 'history_exact_lowercase_commit_id_required': ('Exact lowercase commit ID required',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'history_historical_commit_required': ('Historical commit required',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'history_historical_git_mode_and_file_metadata_differ': ('Historical Git mode and file metadata differ',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'history_historical_outer_ancestor_metadata_differs_or_is_unavailable_storage_restore_refused': ('Historical outer '
                                                                                                  'ancestor metadata '
                                                                                                  'differs or is '
                                                                                                  'unavailable; '
                                                                                                  'storage Restore '
                                                                                                  'refused',
                                                                                                  'Review the stated '
                                                                                                  'condition and '
                                                                                                  'prepare a fresh '
                                                                                                  'review; preserve '
                                                                                                  'any existing '
                                                                                                  'recovery fence.'),
 'history_historical_path_limit_exceeded': ('Historical path limit exceeded',
                                            'Review the stated condition and prepare a fresh review; preserve any '
                                            'existing recovery fence.'),
 'history_historical_path_policy_timed_out': ('Historical path policy timed out',
                                              'Review the stated condition and prepare a fresh review; preserve any '
                                              'existing recovery fence.'),
 'history_historical_storage_target_requires_utf_8_json': ('Historical storage target requires UTF-8 JSON',
                                                           'Review the stated condition and prepare a fresh review; '
                                                           'preserve any existing recovery fence.'),
 'history_history_accepts_only_its_continuation': ('History accepts only its continuation',
                                                   'Review the stated condition and prepare a fresh review; preserve '
                                                   'any existing recovery fence.'),
 'history_history_continuation_expired': ('History continuation expired',
                                          'Review the stated condition and prepare a fresh review; preserve any '
                                          'existing recovery fence.'),
 'history_history_inputs_changed_result_withheld': ('History inputs changed; result withheld',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'history_malformed_history_output': ('Malformed history output',
                                      'Review the stated condition and prepare a fresh review; preserve any existing '
                                      'recovery fence.'),
 'history_refresh_git_source_first': ('Refresh Git Source first',
                                      'Review the stated condition and prepare a fresh review; preserve any existing '
                                      'recovery fence.'),
 'history_response_budget': ('Historical response budget exceeded',
                             'Review the stated condition and prepare a fresh review; preserve any existing recovery '
                             'fence.'),
 'history_restore_inputs_changed_during_review': ('Restore inputs changed during review',
                                                  'Review the stated condition and prepare a fresh review; preserve '
                                                  'any existing recovery fence.'),
 'history_restore_raw_patch_budget_exceeded': ('Restore raw patch budget exceeded',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'history_restore_selection_outside_qualified_safe_scope': ('Restore selection outside qualified safe scope',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'history_restore_target_byte_budget_exceeded': ('Restore target byte budget exceeded',
                                                 'Review the stated condition and prepare a fresh review; preserve any '
                                                 'existing recovery fence.'),
 'history_storage_history_blob_exceeds_limit': ('Storage history blob exceeds limit',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'history_storage_restore_cannot_mix_lifecycle_groups': ('Storage Restore cannot mix lifecycle groups',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'no_result_selected': ('No Result creation or changes selected',
                        'Review the stated condition and prepare a fresh review; preserve any existing recovery '
                        'fence.'),
 'review_expired': ('Apply review expired; review again',
                    'Review the stated condition and prepare a fresh review; preserve any existing recovery fence.'),
 'review_input_changed': ('Selected .storage input changed; requires new Review',
                          'Review the stated condition and prepare a fresh review; preserve any existing recovery '
                          'fence.'),
 'review_stale': ('The reviewed Preview is stale; run a new Preview and review again.',
                  'Review the stated condition and prepare a fresh review; preserve any existing recovery fence.'),
 'workflow_configure_a_manual_or_generated_ssh_deploy_key_before_refresh': ('Configure a manual or generated SSH '
                                                                            'deploy key before Refresh',
                                                                            'Review the stated condition and prepare a '
                                                                            'fresh review; preserve any existing '
                                                                            'recovery fence.'),
 'workflow_configured_native_ssh_identity_required': ('Configured native SSH identity required',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'workflow_confirm_folder_selection_first': ('Confirm folder selection first',
                                             'Review the stated condition and prepare a fresh review; preserve any '
                                             'existing recovery fence.'),
 'workflow_directories_have_no_content_diff': ('Directories have no content diff',
                                               'Review the stated condition and prepare a fresh review; preserve any '
                                               'existing recovery fence.'),
 'workflow_directory_has_no_confirmed_attribute_change': ('Directory has no confirmed attribute change',
                                                          'Review the stated condition and prepare a fresh review; '
                                                          'preserve any existing recovery fence.'),
 'workflow_distinct_bounded_file_and_directory_selections_required': ('Distinct bounded file and directory selections '
                                                                      'required',
                                                                      'Review the stated condition and prepare a fresh '
                                                                      'review; preserve any existing recovery fence.'),
 'workflow_eligibility_source_changed': ('Eligibility source changed',
                                         'Review the stated condition and prepare a fresh review; preserve any '
                                         'existing recovery fence.'),
 'workflow_encoded_detail_limit_exceeded_select_fewer_files_or_a_smaller_change': ('Encoded detail limit exceeded; '
                                                                                   'select fewer files or a smaller '
                                                                                   'change',
                                                                                   'Review the stated condition and '
                                                                                   'prepare a fresh review; preserve '
                                                                                   'any existing recovery fence.'),
 'workflow_encoded_preview_result_limit_exceeded': ('Encoded Preview result limit exceeded',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'workflow_encryption_eligibility_path_limit_exceeded': ('Encryption eligibility path limit exceeded',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'workflow_folder_listing_limit_exceeded': ('Folder listing limit exceeded',
                                            'Review the stated condition and prepare a fresh review; preserve any '
                                            'existing recovery fence.'),
 'workflow_ignore_policy_changed_during_read': ('Ignore policy changed during read',
                                                'Review the stated condition and prepare a fresh review; preserve any '
                                                'existing recovery fence.'),
 'workflow_inputs_changed_during_preview_result_withheld': ('Inputs changed during Preview; result withheld',
                                                            'Review the stated condition and prepare a fresh review; '
                                                            'preserve any existing recovery fence.'),
 'workflow_known_selected_directory_metadata_required': ('Known selected directory metadata required',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'workflow_legacy_addons_layout_is_incompatible_for_selected_addon_configs_resolve_actual_mount_': ('Legacy addons '
                                                                                                    'layout is '
                                                                                                    'incompatible for '
                                                                                                    'selected '
                                                                                                    'addon_configs; '
                                                                                                    'resolve actual '
                                                                                                    'mount mapping '
                                                                                                    'explicitly',
                                                                                                    'Review the stated '
                                                                                                    'condition and '
                                                                                                    'prepare a fresh '
                                                                                                    'review; preserve '
                                                                                                    'any existing '
                                                                                                    'recovery fence.'),
 'workflow_live_policy_changed_during_inspection': ('Live policy changed during inspection',
                                                    'Review the stated condition and prepare a fresh review; preserve '
                                                    'any existing recovery fence.'),
 'workflow_malformed_ignore_evidence': ('Malformed ignore evidence',
                                        'Review the stated condition and prepare a fresh review; preserve any existing '
                                        'recovery fence.'),
 'workflow_malformed_source_tree': ('Malformed source tree',
                                    'Review the stated condition and prepare a fresh review; preserve any existing '
                                    'recovery fence.'),
 'workflow_native_exclude_changed_during_inspection': ('Native exclude changed during inspection',
                                                       'Review the stated condition and prepare a fresh review; '
                                                       'preserve any existing recovery fence.'),
 'workflow_native_preparation_inputs_changed_preserve_unknown_staging': ('Native preparation inputs changed; preserve '
                                                                         'unknown staging',
                                                                         'Review the stated condition and prepare a '
                                                                         'fresh review; preserve any existing recovery '
                                                                         'fence.'),
 'workflow_policy_budget_exceeded': ('Policy budget exceeded',
                                     'Review the stated condition and prepare a fresh review; preserve any existing '
                                     'recovery fence.'),
 'workflow_policy_changed': ('Policy changed',
                             'Review the stated condition and prepare a fresh review; preserve any existing recovery '
                             'fence.'),
 'workflow_policy_outside_the_safe_managed_contour': ('Policy outside the safe managed contour',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'workflow_prepared_native_source_differs_from_tracking_authority_preserve_staging': ('Prepared native source differs '
                                                                                      'from tracking authority; '
                                                                                      'preserve staging',
                                                                                      'Review the stated condition and '
                                                                                      'prepare a fresh review; '
                                                                                      'preserve any existing recovery '
                                                                                      'fence.'),
 'workflow_prepared_native_source_lacks_its_index_preserve_partial_state': ('Prepared native source lacks its index; '
                                                                            'preserve partial state',
                                                                            'Review the stated condition and prepare a '
                                                                            'fresh review; preserve any existing '
                                                                            'recovery fence.'),
 'workflow_qualified_index_prepared_authority_changed_after_wait_preserve_staging': ('Qualified index/prepared '
                                                                                     'authority changed after wait; '
                                                                                     'preserve staging',
                                                                                     'Review the stated condition and '
                                                                                     'prepare a fresh review; preserve '
                                                                                     'any existing recovery fence.'),
 'workflow_refresh_git_source_first': ('Refresh Git Source first',
                                       'Review the stated condition and prepare a fresh review; preserve any existing '
                                       'recovery fence.'),
 'workflow_selected_input_is_outside_confirmed_safe_scope': ('Selected input is outside confirmed safe scope',
                                                             'Review the stated condition and prepare a fresh review; '
                                                             'preserve any existing recovery fence.'),
 'workflow_selected_path_limit_exceeded': ('Selected path limit exceeded',
                                           'Review the stated condition and prepare a fresh review; preserve any '
                                           'existing recovery fence.'),
 'workflow_selected_save_path_is_outside_confirmed_safe_scope': ('Selected Save path is outside confirmed safe scope',
                                                                 'Review the stated condition and prepare a fresh '
                                                                 'review; preserve any existing recovery fence.'),
 'workflow_source_changed': ('Source changed',
                             'Review the stated condition and prepare a fresh review; preserve any existing recovery '
                             'fence.'),
 'workflow_source_changed_refresh_git_source_first': ('Source changed; Refresh Git Source first',
                                                      'Review the stated condition and prepare a fresh review; '
                                                      'preserve any existing recovery fence.'),
 'workflow_source_ignore_policy_is_not_a_regular_blob': ('Source ignore policy is not a regular blob',
                                                         'Review the stated condition and prepare a fresh review; '
                                                         'preserve any existing recovery fence.'),
 'workflow_source_unavailable': ('Source unavailable',
                                 'Review the stated condition and prepare a fresh review; preserve any existing '
                                 'recovery fence.'),
 'workflow_trusted_startup_freshness_required': ('Trusted startup freshness required',
                                                 'Review the stated condition and prepare a fresh review; preserve any '
                                                 'existing recovery fence.'),
 'workflow_unrecognized_native_index_inspect_it_before_refresh': ('Unrecognized native index; inspect it before '
                                                                  'Refresh',
                                                                  'Review the stated condition and prepare a fresh '
                                                                  'review; preserve any existing recovery fence.'),
 'workflow_unsafe_source_policy': ('Unsafe source policy',
                                   'Review the stated condition and prepare a fresh review; preserve any existing '
                                   'recovery fence.')})
REASONS['response_budget']=('The encoded review exceeds its configured response budget.','Select fewer files or a smaller change and review again.')
REASONS=types.MappingProxyType(REASONS)
ELIGIBILITY=types.MappingProxyType(ELIGIBILITY)
ALIASES=types.MappingProxyType(ALIASES)

def safe_path(value):
    if type(value) is not str or len(value.encode('utf8', 'replace')) > 512 or not re.fullmatch(r'(?:homeassistant|addon_configs/[A-Za-z0-9_-]+)/[A-Za-z0-9_ .,/+-]+', value):return ''
    parts=value.split('/')
    if any(part in ('','..','.','.git','.ssh') for part in parts):return ''
    if '.storage' in parts and value!='homeassistant/.storage/core.config_entries':return ''
    return value


@functools.lru_cache(maxsize=4)
def _code_registry(module_keys):
    codes={};locations={}
    def collect(code,module,qualname,depth=0):
        if depth>20:return
        codes[code]=(module,qualname)
        locations[(module,qualname)]=code
        for constant in code.co_consts:
            if isinstance(constant,types.CodeType):collect(constant,module,qualname+' / '+constant.co_name,depth+1)
    for name,_identity in module_keys:
        module=sys.modules.get(name)
        if module is None:continue
        values=list(vars(module).values())
        for value in list(values):
            if isinstance(value,type) and value.__module__==name:values.extend(vars(value).values())
        for value in values:
            if isinstance(value,(staticmethod,classmethod)):value=value.__func__
            if isinstance(value,types.FunctionType) and value.__module__==name:collect(value.__code__,name,value.__qualname__.replace('.',' / '))
    return codes,locations


def trusted_registry():
    return _code_registry(tuple((name,id(sys.modules.get(name))) for name in MODULES))


def valid_location(row):
    if type(row) is not dict or set(row)!={'module','function','line'} or row.get('module') not in MODULES or type(row.get('function')) is not str or len(row['function'])>240 or not re.fullmatch(r'[A-Za-z0-9_<>]+(?: / [A-Za-z0-9_<>]+)*',row['function']) or type(row.get('line')) is not int:return False
    code=trusted_registry()[1].get((row['module'],row['function']))
    if code is None:return False
    lines=[line for _,line in dis.findlinestarts(code)]
    return bool(lines) and min(lines)<=row['line']<=max(lines)


def _frames(error):
    codes=trusted_registry()[0];frames=[]
    tb=BaseException.__dict__['__traceback__'].__get__(error,type(error))
    for frame,line in traceback.walk_tb(tb):
        known=codes.get(frame.f_code)
        if known:frames.append(dict(module=known[0],function=known[1],line=max(1,min(line,100000))))
    return frames[-4:]


def project(error, stage, path=''):
    from native_git import GitFailure,GitOutputLimit,PublicationLeaseRejected,SourceUnavailable
    from native_encryption import EncryptionFailure,EncryptionEligibilityFailure,ProviderUnavailable,InvalidIdentity
    from native_scope import InvalidSelection
    from native_paths import InvalidPath
    from native_metadata import InvalidMetadata
    from native_preview import PreviewFailure
    from encryption_web import EncryptionBusy
    from direct_auth import Refused
    from backups import FreshBackupRequired
    from docker_api import DockerAPIError,DockerNotFound
    trusted=(PreviewFailure,GitFailure,GitOutputLimit,PublicationLeaseRejected,SourceUnavailable,EncryptionFailure,EncryptionEligibilityFailure,ProviderUnavailable,InvalidIdentity,EncryptionBusy)
    code='unexpected_error';context={};eligible=False;reason='';logical=safe_path(path)
    if type(error) in trusted:
        supplied=error.__dict__.get('diagnostic_code')
        if type(supplied) is str and supplied in REASONS:code=supplied
        elif type(error) is EncryptionBusy:code='operation_changed'
        elif type(error) is PublicationLeaseRejected:code='lease_rejected'
        elif type(error) is SourceUnavailable:code='source_unavailable'
        elif type(error) is GitOutputLimit:code='budget_exceeded'
        elif type(error) is InvalidIdentity:code='key_invalid'
        elif type(error) is ProviderUnavailable:code='provider_failed'
        elif type(error) is GitFailure and type(error.__dict__.get('returncode')) is int:code='git_failed'
        supplied_context=error.__dict__.get('diagnostic_context')
        if type(supplied_context) is dict:
            logical=safe_path(supplied_context.get('path')) or logical
            resource=supplied_context.get('resource')
            if type(resource) is str and resource in ('file_bytes','review_bytes','proposal_bytes','batch_bytes','policy_paths','operation_seconds','policy_bytes','key_catalog_bytes','private_key_bytes','provider_diagnostic_bytes','provider_output_bytes','provider_seconds','path_count','git_input_bytes','git_output_bytes','git_diagnostic_bytes'):context['resource']=resource
            limit=supplied_context.get('limit')
            if type(limit) in (int,float) and 0<limit<=1073741824:context['limit']=limit
            for key in ('line','column'):
                number=supplied_context.get(key)
                if type(number) is int and 1<=number<=100000:context[key]=number
        if type(error) is EncryptionEligibilityFailure and supplied=='file_missing':logical=safe_path(error.__dict__.get('encryption_path'))
        if type(error) is EncryptionEligibilityFailure and supplied!='file_missing':
            candidate=error.__dict__.get('encryption_code')
            if type(candidate) is str and candidate in ELIGIBILITY:
                code=candidate;eligible=True;logical=safe_path(error.__dict__.get('encryption_path'))
                reason=ELIGIBILITY[code][0]
                if code=='ignored':
                    origins={'Ignored by .gitignore','Ignored by Git info/exclude','Ignored by Git exclude policy'}
                    candidate_reason=error.__dict__.get('encryption_reason')
                    if type(candidate_reason) is str and candidate_reason in origins:reason=candidate_reason
        number=error.__dict__.get('returncode')
        if type(number) is int and -255<=number<=255:context['returncode']=number
    elif type(error) is _catalog.CatalogError:
        key=error.__dict__.get('key')
        if type(key) is str and key.startswith('error.') and key in _catalog.EN_TEXT:
            code='catalog_'+key.replace('.','_');context['message_key']=key;context['catalog_fields']=catalog_fields(error.__dict__.get('values'))
    elif type(error) is FreshBackupRequired:code='backup_required'
    elif type(error) in (DockerAPIError,DockerNotFound):code='docker_unavailable'
    elif type(error) is Refused:code='authority_changed'
    elif type(error) is InvalidSelection:code='scope_invalid'
    elif type(error) is InvalidPath:code='path_unsafe'
    elif type(error) is InvalidMetadata:code='permissions_changed'
    elif type(error) in (PermissionError,FileNotFoundError,IsADirectoryError,NotADirectoryError,OSError):
        code='io_permission' if type(error) is PermissionError else 'file_missing' if type(error) is FileNotFoundError else 'file_kind' if type(error) in (IsADirectoryError,NotADirectoryError) else 'io_failed'
    elif type(error) is TimeoutError:code='operation_timeout'
    elif type(error) is subprocess.TimeoutExpired:code='provider_timeout' if stage in ('transform','key_validation') else 'git_timeout'
    elif type(error) in (ValueError,TypeError) and stage=='request_validation':code='request_invalid'
    if type(error) in (PermissionError,FileNotFoundError,IsADirectoryError,NotADirectoryError,OSError,TimeoutError):
        number=error.errno
        if type(number) is int and number in errno.errorcode:context.update(errno=number,errno_name=errno.errorcode[number])
    builtin={json.JSONDecodeError:'JSONDecodeError',RuntimeError:'RuntimeError',ValueError:'ValueError',TypeError:'TypeError',AssertionError:'AssertionError',KeyError:'KeyError',OSError:'OSError',PermissionError:'PermissionError',FileNotFoundError:'FileNotFoundError',TimeoutError:'TimeoutError',UnicodeDecodeError:'UnicodeDecodeError',SyntaxError:'SyntaxError',AttributeError:'AttributeError',IndexError:'IndexError',NameError:'NameError',ZeroDivisionError:'ZeroDivisionError',RecursionError:'RecursionError',MemoryError:'MemoryError'}
    context['error_type']=builtin.get(type(error),'RegisteredFailure' if type(error) in trusted else 'ApplicationError')
    frames=_frames(error)
    if frames:context['locations']=frames
    summary,action=ELIGIBILITY[code] if eligible else REASONS[code]
    return dict(code=code,reason=reason or summary,summary=reason or summary,action=action,stage=stage if stage in STAGES else 'request_validation',path=logical,context=context,eligibility=eligible)


PHASE_TRUTH={
 'operation_pre_effect':'The action was refused before its first approved business effect.',
 'read_failed':'The read-only action failed; it made no approved business changes.',
 'operation_unknown':'The action failed; its business effect status must be checked before retrying.',
 'pre_effect':'No changes were published.',
 'rolled_back':'No changes were published; the owned local preparation was restored.',
 'not_published':'Git rejected the exact publication lease; no remote update was accepted. Preserve any remaining local recovery fence.',
 'unknown':'Publication may have been issued; its outcome is not confirmed.',
 'local_effect':'Local Git preparation may have changed; no remote publication was issued by this attempt.',
 'published_recovery_required':'Publication is confirmed; local finalization or recovery is required.',
}
INSPECT_ACTION='Use [Inspect Save publication]; do not retry publication or clear the recovery fence.'


def format_feedback(feedback):
    """One text projection, also used to regenerate validated snapshot fields."""
    phase=feedback['phase'];context=feedback['context']
    if (feedback.get('code')=='action_refused' or feedback.get('code') in CATALOG_CODES) and type(context.get('message_key')) is str:
        i18n=_catalog
        key=context['message_key']
        if key.startswith('error.') and key in i18n.EN_TEXT:
            fields=catalog_fields(context.get('catalog_fields'))
            feedback['summary']=re.sub(r'\{([A-Za-z0-9_]+)\}',lambda match:str(fields.get(match.group(1),'<value omitted>')),i18n.EN_TEXT[key]);feedback['reason']=feedback['summary']
    if phase in ('published_recovery_required','unknown','local_effect'):feedback['action']=INSPECT_ACTION
    if phase=='operation_unknown':feedback['action']='Check the current action status and use its existing recovery controls before retrying.'
    technical='; '.join(key+'='+str(context[key]) for key in ('error_type','resource','limit','errno_name','errno','returncode','line','column') if key in context)
    locations=', '.join(item['module']+' / '+item['function']+' @ line '+str(item['line']) for item in context.get('locations',[]))
    feedback['message']=feedback['summary']+(' Path: '+feedback['path']+'.' if feedback['path'] else '')+' '+PHASE_TRUTH[phase]+' '+feedback['action']+' Code: '+feedback['code']+'. Stage: '+feedback['stage']+'. Reference: '+feedback['command_id']+'.'+(' Context: '+technical+'.' if technical else '')+(' Location: '+locations+'.' if locations else '')
    return feedback


def reproject_saved_feedback(value,command_id,generation):
    """Regenerate only typed, bounded fields; never restore persisted free text."""
    import math
    required={'schema','code','reason','summary','action','stage','path','context','eligibility','phase','command_id','generation','message'}
    if type(value) is not dict or set(value) not in (required,required|{'operation_id'}) or type(value.get('schema')) is not int or value.get('schema')!=1:return None
    if type(command_id) is not str or not re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',command_id) or value.get('command_id')!=command_id or type(generation) is not int or value.get('generation')!=generation:return None
    code=value.get('code');stage=value.get('stage');phase=value.get('phase');eligible=value.get('eligibility')
    if type(code) is not str or code not in (ELIGIBILITY if eligible is True else REASONS) or type(eligible) is not bool or type(stage) is not str or stage not in STAGES or type(phase) is not str or phase not in PHASE_TRUTH:return None
    path=value.get('path')
    if type(path) is not str or path and safe_path(path)!=path:return None
    context=value.get('context')
    if type(context) is not dict or not set(context)<={'error_type','resource','limit','errno','errno_name','returncode','line','column','locations','message_key','catalog_fields'}:return None
    types_allowed={'RuntimeError','ValueError','TypeError','AssertionError','KeyError','OSError','PermissionError','FileNotFoundError','TimeoutError','UnicodeDecodeError','RegisteredFailure','ApplicationError','SyntaxError','AttributeError','IndexError','NameError','ZeroDivisionError','RecursionError','MemoryError','DetectedRefusal','JSONDecodeError'}
    if type(context.get('error_type')) is not str or context['error_type'] not in types_allowed:return None
    clean={'error_type':context['error_type']}
    if 'message_key' in context:
        i18n=_catalog
        key=context['message_key']
        if type(key) is not str or not key.startswith('error.') or key not in i18n.EN_TEXT:return None
        clean['message_key']=key
    if 'catalog_fields' in context:
        fields=catalog_fields(context['catalog_fields'])
        if fields!=context['catalog_fields']:return None
        clean['catalog_fields']=fields
    for key in ('line','column'):
        if key in context:
            if type(context[key]) is not int or not 1<=context[key]<=100000:return None
            clean[key]=context[key]
    if 'returncode' in context:
        if type(context['returncode']) is not int or not -255<=context['returncode']<=255:return None
        clean['returncode']=context['returncode']
    if 'errno' in context or 'errno_name' in context:
        if type(context.get('errno')) is not int or errno.errorcode.get(context['errno'])!=context.get('errno_name'):return None
        clean.update(errno=context['errno'],errno_name=context['errno_name'])
    if 'resource' in context or 'limit' in context:
        resources={'file_bytes','review_bytes','proposal_bytes','batch_bytes','policy_paths','operation_seconds','policy_bytes','key_catalog_bytes','private_key_bytes','provider_diagnostic_bytes','provider_output_bytes','provider_seconds','path_count','git_input_bytes','git_output_bytes','git_diagnostic_bytes'}
        if type(context.get('resource')) is not str or context['resource'] not in resources or type(context.get('limit')) not in (int,float) or not math.isfinite(context['limit']) or not 0<context['limit']<=1073741824:return None
        clean.update(resource=context['resource'],limit=context['limit'])
    if 'locations' in context:
        rows=context['locations']
        if type(rows) is not list or len(rows)>4:return None
        clean['locations']=[]
        # Saved locations use identifiers from the same registered application
        # modules, never a filename or a source-code excerpt.
        for row in rows:
            if type(row) is not dict or set(row)!={'module','function','line'} or row.get('module') not in MODULES or type(row.get('function')) is not str or not re.fullmatch(r'[A-Za-z0-9_<>]+(?: / [A-Za-z0-9_<>]+)*',row['function']) or len(row['function'])>120 or type(row.get('line')) is not int or not 1<=row['line']<=100000:return None
            if not valid_location(row):return None
            clean['locations'].append(dict(row))
    summary,action=ELIGIBILITY[code] if eligible else REASONS[code]
    if eligible and code=='ignored' and value.get('reason') in ('Ignored by .gitignore','Ignored by Git info/exclude','Ignored by Git exclude policy'):summary=value['reason']
    result=dict(schema=1,code=code,reason=summary,summary=summary,action=action,stage=stage,path=path,context=clean,eligibility=eligible,phase=phase,command_id=command_id,generation=generation)
    if 'operation_id' in value:
        operation_id=value['operation_id']
        if type(operation_id) is not str or not re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',operation_id):return None
        result['operation_id']=operation_id
    return format_feedback(result)


def restore_owned_snapshot_diagnostic(raw,snapshot,store=None):
    """Narrow typed re-projection after the ordinary secret/host scrub."""
    if type(raw) is not dict or type(snapshot) is not dict:return
    records=raw.get('command_records') or {}
    if type(records) is not dict:return
    ordered=[(key,row) for key,row in records.items() if type(row) is dict and type(row.get('accepted_at')) is str]
    if not ordered:return
    command_id,record=max(ordered,key=lambda pair:pair[1]['accepted_at'])
    generation=raw.get('operation_generation');command=record.get('command');result=record.get('result')
    if record.get('generation')!=generation or command not in ('native_review_save','native_save','native_inspect_save') or record.get('status')!='terminal' or type(result) is not dict or type(result.get('diagnostic_schema')) is not int or result.get('diagnostic_schema')!=1:return
    operation=raw.get('active_operation') or {}
    saved=result.get('encryption_feedback')
    expected_operation=saved.get('operation_id') if command=='native_inspect_save' and type(saved) is dict else command_id
    if operation and (command=='native_review_save' or operation.get('command')!='native_save' or operation.get('command_id')!=expected_operation):return
    feedback=reproject_saved_feedback(result.get('encryption_feedback'),command_id,generation)
    if feedback is None:
        if type(command_id) is not str or not re.fullmatch(r'[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}',command_id):return
        summary,action=REASONS['diagnostic_invalid']
        feedback=format_feedback(dict(schema=1,code='diagnostic_invalid',reason=summary,summary=summary,action=action,stage='snapshot_validation',path='',context={'error_type':'ApplicationError'},eligibility=False,phase='unknown',command_id=command_id,generation=generation))
        target=(snapshot.get('command_records') or {}).get(command_id)
        if type(target) is not dict or type(target.get('result')) is not dict:return
        target['result'].update(message=feedback['message'],encryption_feedback=feedback)
        if raw.get('last_action')==command and raw.get('last_message')==result.get('message'):
            snapshot['last_message']=feedback['message']
            lines=snapshot.get('last_details');originals=raw.get('last_details')
            if isinstance(lines,list) and isinstance(originals,list) and len(lines)==len(originals):snapshot['last_details']=[feedback['message'] if original==result.get('message') else line for original,line in zip(originals,lines)]
        return
    operation=raw.get('active_operation') or {};operation_id=feedback.get('operation_id')
    if operation and (operation.get('command')!='native_save' or operation.get('command_id')!=operation_id):return
    if operation_id and command!='native_inspect_save' and operation_id!=command_id:return
    if feedback.get('path') and (store is None or not store.diagnostic_path_matches(command_id,record,feedback['path'])):feedback['path']='';format_feedback(feedback)
    phase=feedback['phase'];evidence=operation.get('evidence') or {}
    if phase=='not_published' and not (result.get('lease_rejected') is True or evidence.get('phase')=='rejected_local'):return
    if phase=='rolled_back' and not (result.get('published') is False and result.get('safe_terminal') is True):return
    if phase=='published_recovery_required' and not (evidence.get('publication_observed') is True or result.get('published') is True):return
    if phase in ('unknown','local_effect') and not evidence:return
    if phase=='pre_effect' and evidence:return
    target=(snapshot.get('command_records') or {}).get(command_id)
    if type(target) is not dict or type(target.get('result')) is not dict:return
    target['result'].update(message=feedback['message'],encryption_feedback=feedback)
    if raw.get('last_action')==command and raw.get('last_message')==result.get('message'):
        snapshot['last_message']=feedback['message']
        raw_lines=raw.get('last_details') or [];lines=snapshot.get('last_details')
        if isinstance(lines,list) and isinstance(raw_lines,list) and len(lines)==len(raw_lines):
            snapshot['last_details']=[feedback['message'] if original==result.get('message') else redacted for original,redacted in zip(raw_lines,lines)]
