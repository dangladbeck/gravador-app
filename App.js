import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioPlayer, useAudioRecorder, useAudioRecorderState } from 'expo-audio';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, Button } from 'react-native';
import Toast from 'react-native-toast-message';


export default function App() {
  const [permissaoConcedida, setPermissaoConcedida] = useState(false);
  const [uriAudio, setUriAudio] = useState(null);
  const [mensagem, setMensagem] = useState("");

  const gravador = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const estadoGravador = useAudioRecorderState(gravador);
  const player = useAudioPlayer(uriAudio || undefined);

  const exibirMensagem = (msg) => {
    setMensagem(msg);
    setTimeout(() => {
      setMensagem("");
    }, 2000);
  };

  const solicitarPermissaoMicrofone = async () => {
    try {
      const resultado = await AudioModule.requestRecordingPermissionsAsync();
      setPermissaoConcedida(resultado.granted);
      if (!resultado.granted) {
        exibirMensagem("Para prosseguir, conceda acesso ao microfone.");
      }
    } catch (error) {
      exibirMensagem("Não foi possível solicitar permissão ao microfone. " + error);
    }
  };

  const iniciarGravacao = async () => {
    try {
      if (!permissaoConcedida) {
        exibirMensagem("Permissão ao microfone não foi concedida.");
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true
      });

      await gravador.prepareToRecordAsync();
      gravador.record();
    } catch (error) {
      exibirMensagem("Erro ao iniciar a gravação. " + error);
    }
  };

  const pararGravacao = async () => {
    try {
      await gravador.stop();

      const uri = gravador.uri;
      if (uri) {
        setUriAudio(uri);
        exibirMensagem("Gravação finalizada. Arquivo salvo em " + uri);
      }
      else {
        exibirMensagem("O arquivo da gravação não foi localizado.");
      }
    } catch (error) {
      exibirMensagem("Erro ao parar gravação. " + error);
    }
  };

  const playAudio = async () => {
    try {
      if (!uriAudio) {
        exibirMensagem("Nenhum áudio para ser reproduzido.");
        return;
      }

      await player.seekTo(0);
      player.play();

    } catch (error) {
      exibirMensagem("Erro ao reproduzir o áudio. " + error);
    }
  };

  useEffect(() => {  // executado quando a aplicação for aberta
    solicitarPermissaoMicrofone();
    setAudioModeAsync({
      allowsRecording: true,
      playsInSilentMode: true
    });
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>App Gravador</Text>
      {mensagem && (
      <View style={styles.notificacao} role="alert">
        <Text>{mensagem}</Text>
      </View>
      )}
      <View style={styles.button}>
        <Button title={estadoGravador.isRecording ? "Parar Gravação" : "Iniciar Gravação"}
          onPress={estadoGravador.isRecording ? pararGravacao : iniciarGravacao}
        />
      </View>
      <View style={styles.button}>
        <Button title={"Reproduzir Áudio"} onPress={playAudio} disabled={!uriAudio}/>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFF',
    padding: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    marginBottom: 20,
  },
  button: {
    margin: 5,
    width: 150,
  },
  notificacao: {
    backgroundColor: 'lightblue',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 8,
    margin: 16,
    elevation: 2,
    alignSelf: 'center'
  }
});
