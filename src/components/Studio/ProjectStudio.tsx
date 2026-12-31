import { useEffect, useRef } from 'react';
import Icon from '../UI/Icon';
import DesignPanel from './DesignPanel';
import SnapshotPanel from './SnapshotPanel';
export default function ProjectStudio({ onClose }: { onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => { dialog.current?.showModal(); }, []);
  return <dialog ref={dialog} className="studio-dialog" onCancel={event => { event.preventDefault(); onClose(); }} aria-labelledby="studio-title">
    <h2 id="studio-title"><Icon name="appearance" />Project studio</h2>
    <DesignPanel />
    <SnapshotPanel />
    <div className="studio-actions"><button className="btn btn-primary" onClick={onClose}>Done</button></div>
  </dialog>;
}
